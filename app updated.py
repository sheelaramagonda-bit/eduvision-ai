import uuid
import os
import json
import time
import ast
import shutil
import subprocess
import sys
import tempfile
import random
from datetime import datetime, timedelta

from dotenv import load_dotenv

from flask import (
    Flask, render_template, request, redirect, flash,
    session, url_for, jsonify, Response, stream_with_context
)

from flask_mail import Mail, Message as MailMessage
from itsdangerous import URLSafeTimedSerializer, SignatureExpired, BadSignature
from groq import Groq
from werkzeug.utils import secure_filename

from database.models import (
    db,
    User,
    Conversation,
    Message,
    UserProfile,
    Notification,
    ProblemReport,
    SupportConversation,
    SupportMessage,
    UserActivity
)


# =========================================================
# ENVIRONMENT AND FLASK CONFIGURATION
# =========================================================

load_dotenv()

app = Flask(__name__)

app.secret_key = os.environ.get(
    "EDUVISION_SECRET_KEY",
    "change_this_to_a_long_random_secret_key"
)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///eduvision.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["MAX_CONTENT_LENGTH"] = 20 * 1024 * 1024

# Base address used in password-reset emails.
# Override EDUVISION_PUBLIC_BASE_URL in the environment when the address changes
# or when the application is deployed to a public HTTPS domain.
app.config["PASSWORD_RESET_BASE_URL"] = os.getenv(
    "EDUVISION_PUBLIC_BASE_URL",
    "http://10.20.171.82:5000"
).rstrip("/")

db.init_app(app)

password_reset_completed = False


# =========================================================
# FILE ATTACHMENTS
# =========================================================

UPLOAD_FOLDER = os.path.join(
    app.root_path,
    "instance",
    "uploads"
)

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

ALLOWED_ATTACHMENT_EXTENSIONS = {
    "pdf", "docx", "txt", "md", "csv", "json",
    "py", "js", "html", "css", "sql", "xml"
}


def get_file_extension(filename):
    return filename.rsplit(".", 1)[1].lower() if "." in filename else ""


def extract_attachment_text(file_path, extension):

    if extension in {
        "txt", "md", "csv", "json", "py",
        "js", "html", "css", "sql", "xml"
    }:
        with open(
            file_path,
            "r",
            encoding="utf-8",
            errors="replace"
        ) as file:
            return file.read()

    if extension == "pdf":
        try:
            from pypdf import PdfReader
        except ImportError:
            raise RuntimeError("Install PDF support using: pip install pypdf")

        reader = PdfReader(file_path)

        return "\n\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

    if extension == "docx":
        try:
            from docx import Document
        except ImportError:
            raise RuntimeError("Install DOCX support using: pip install python-docx")

        document = Document(file_path)

        return "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
            if paragraph.text.strip()
        )

    raise RuntimeError("Unsupported attachment type.")


# =========================================================
# EMAIL CONFIGURATION
# =========================================================

app.config["MAIL_SERVER"] = "smtp.gmail.com"
app.config["MAIL_PORT"] = 587
app.config["MAIL_USE_TLS"] = True
app.config["MAIL_USE_SSL"] = False
app.config["MAIL_USERNAME"] = os.getenv("EDUVISION_MAIL_USERNAME")
app.config["MAIL_PASSWORD"] = os.getenv("EDUVISION_MAIL_PASSWORD")
app.config["MAIL_DEFAULT_SENDER"] = os.getenv("EDUVISION_MAIL_USERNAME")

mail = Mail(app)


# =========================================================
# GROQ AI CONFIGURATION
# =========================================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-20b")

groq_client = None

try:

    if GROQ_API_KEY:
        groq_client = Groq(api_key=GROQ_API_KEY)
        print("EduVision Groq AI initialized.")

    else:
        print("WARNING: GROQ_API_KEY is not configured.")

except Exception:
    app.logger.exception("Groq initialization failed.")


# =========================================================
# PASSWORD RESET
# =========================================================

serializer = URLSafeTimedSerializer(app.secret_key)

PASSWORD_RESET_SALT = "eduvision-password-reset"


# =========================================================
# CREATE DATABASE TABLES
# =========================================================

with app.app_context():
    db.create_all()


# =========================================================
# COMMON AUTHENTICATION HELPERS
# =========================================================

def get_logged_in_user():

    user_id = session.get("user_id")

    if not user_id:
        return None

    user = db.session.get(User, user_id)

    if user is None:
        session.clear()

    return user


def login_required_redirect():

    user = get_logged_in_user()

    if user is None:
        return None

    return user


def is_admin_user(user):

    admin_email = os.getenv(
        "EDUVISION_ADMIN_EMAIL",
        ""
    ).strip().lower()

    return bool(
        user
        and admin_email
        and user.email.strip().lower() == admin_email
    )


def require_admin():

    user = get_logged_in_user()

    if not user:

        return None, (
            jsonify({
                "success": False,
                "error": "Please log in."
            }),
            401
        )

    if not is_admin_user(user):

        return None, (
            jsonify({
                "success": False,
                "error": "You are not authorized to access the admin inbox."
            }),
            403
        )

    return user, None


# =========================================================
# NOTIFICATION CREATION HELPER
# =========================================================

def create_user_notification(
    user_id,
    title,
    message,
    category="system",
    module=None,
    action_url=None
):

    notification = Notification(
        user_id=user_id,
        title=str(title).strip()[:200],
        message=str(message).strip(),
        category=str(category).strip()[:50] or "system",
        module=str(module).strip()[:100] if module else None,
        action_url=str(action_url).strip()[:500] if action_url else None
    )

    db.session.add(notification)

    return notification


def notification_to_dict(item):

    return {
        "id": item.id,
        "title": item.title,
        "message": item.message,
        "category": item.category,
        "module": item.module or "",
        "action_url": item.action_url or "",
        "is_read": item.is_read,
        "created_at": item.created_at.isoformat()
    }


# =========================================================
# USER PROGRESS AND ACHIEVEMENT NOTIFICATIONS
# =========================================================

def record_user_activity(user_id, activity_type, reference_id=None):

    activity_type = str(activity_type).strip()

    reference_id = (
        str(reference_id)
        if reference_id is not None
        else None
    )

    # Prevent duplicate activity records.
    if reference_id:

        existing = UserActivity.query.filter_by(
            user_id=user_id,
            activity_type=activity_type,
            reference_id=reference_id
        ).first()

        if existing:
            return False

    # Record activity.
    activity = UserActivity(
        user_id=user_id,
        activity_type=activity_type,
        reference_id=reference_id
    )

    db.session.add(activity)

    # Create an achievement notification.
    notification_details = {

        "coding_solved": {
            "title": "Coding challenge completed!",
            "message": (
                "Great work! You successfully completed a coding challenge. "
                "Keep building your problem-solving skills."
            ),
            "category": "achievement",
            "module": "Coding Practice",
            "action_url": "/coding"
        },

        "interview_completed": {
            "title": "Mock interview completed!",
            "message": (
                "Your mock interview activity has been recorded. "
                "Review your performance and keep improving."
            ),
            "category": "achievement",
            "module": "Mock Interview",
            "action_url": "/interview"
        },

        "skill_analysis": {
            "title": "Skill analysis completed!",
            "message": (
                "Your skill analysis activity has been recorded. "
                "Continue working towards your career goals."
            ),
            "category": "achievement",
            "module": "Skill Gap Analyzer",
            "action_url": "/skill-gap-analyzer"
        },

        "resume_created": {
            "title": "Resume activity completed!",
            "message": (
                "Your resume-building activity has been recorded. "
                "Keep your professional profile up to date."
            ),
            "category": "achievement",
            "module": "Resume Builder",
            "action_url": "/resume-builder"
        }
    }

    details = notification_details.get(activity_type)

    if details:

        create_user_notification(
            user_id=user_id,
            title=details["title"],
            message=details["message"],
            category=details["category"],
            module=details["module"],
            action_url=details["action_url"]
        )

    return True


# =========================================================
# DAILY REMINDER GENERATION
# =========================================================

def generate_daily_notifications(user):

    if not user:
        return False

    now = datetime.utcnow()

    today_start = now.replace(
        hour=0,
        minute=0,
        second=0,
        microsecond=0
    )

    # Only one automatic reminder per user per UTC day.
    existing_reminder = Notification.query.filter(
        Notification.user_id == user.id,
        Notification.category == "reminder",
        Notification.created_at >= today_start
    ).first()

    if existing_reminder:
        return False

    reminders = [

        {
            "title": "Your daily learning reminder",
            "message": (
                "Spend a little time today improving your programming skills. "
                "Every small step counts!"
            ),
            "module": "Coding Practice",
            "action_url": "/coding"
        },

        {
            "title": "Keep improving your skills",
            "message": (
                "Have you reviewed your technical skills recently? "
                "Check your strengths and areas for improvement."
            ),
            "module": "Skill Gap Analyzer",
            "action_url": "/skill-gap-analyzer"
        },

        {
            "title": "Interview preparation reminder",
            "message": (
                "Practice answering a few interview questions today "
                "to build your confidence."
            ),
            "module": "Mock Interview",
            "action_url": "/interview"
        },

        {
            "title": "Give your resume some attention",
            "message": (
                "Take a moment to review your resume and make sure "
                "your latest skills and experience are included."
            ),
            "module": "Resume Builder",
            "action_url": "/resume-builder"
        },

        {
            "title": "Your learning journey continues!",
            "message": (
                "Consistency makes a difference. Complete one small "
                "learning task today and keep your progress moving."
            ),
            "module": "Dashboard",
            "action_url": "/dashboard-details"
        },

        {
            "title": "A new day, a new opportunity!",
            "message": (
                "Set aside a little time for learning today. "
                "Your future skills are built through consistent practice."
            ),
            "module": "Dashboard",
            "action_url": "/dashboard-details"
        },

        {
            "title": "Time to practise!",
            "message": (
                "Try solving a new programming problem today. "
                "Practice helps you become more confident."
            ),
            "module": "Coding Practice",
            "action_url": "/coding"
        }
    ]

    reminder = random.choice(reminders)

    try:

        create_user_notification(
            user_id=user.id,
            title=reminder["title"],
            message=reminder["message"],
            category="reminder",
            module=reminder["module"],
            action_url=reminder["action_url"]
        )

        db.session.commit()

        return True

    except Exception:

        db.session.rollback()

        app.logger.exception(
            "Daily notification generation failed."
        )

        return False


# =========================================================
# HOME AND PUBLIC PAGES
# =========================================================

@app.route("/")
def home():
    return render_template("index.html")


@app.route("/features")
def features():
    return render_template("features.html")


@app.route("/modules")
def modules():
    return render_template("modules.html")


@app.route("/about")
def about():
    return render_template("about.html")


@app.route("/contact", methods=["GET", "POST"])
def contact():

    if request.method == "POST":

        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip()
        subject = request.form.get("subject", "").strip()
        message = request.form.get("message", "").strip()

        if not all([name, email, subject, message]):

            flash("Please fill in all fields.", "danger")

            return redirect(url_for("contact"))

        try:

            mail_username = app.config.get("MAIL_USERNAME")

            if not mail_username:
                raise RuntimeError("MAIL_USERNAME is not configured.")

            msg = MailMessage(
                subject=f"EduVision AI Contact - {subject}",
                sender=mail_username,
                recipients=[mail_username],
                reply_to=email
            )

            msg.body = f"""Name:
{name}

Email:
{email}

Subject:
{subject}

Message:
{message}
"""

            mail.send(msg)

            flash(
                "Your message has been sent successfully!",
                "success"
            )

        except Exception:

            app.logger.exception("CONTACT EMAIL ERROR")

            flash(
                "Unable to send your message right now. "
                "Please check the Flask terminal.",
                "danger"
            )

        return redirect(url_for("contact"))

    return render_template("contact.html")


# =========================================================
# MODULE PAGES
# =========================================================

@app.route("/ai_chat")
def ai_chat():
    return render_template("ai_chat.html")


@app.route("/skill-gap-analyzer")
def skill_gap_analyzer():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    return render_template(
        "skill-gap-analyzer.html",
        user_name=user.name
    )


@app.route("/ai_assistant")
def ai_assistant():
    return redirect(url_for("skill_gap_analyzer"))


@app.route("/coding")
def coding():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    return render_template("coding-practice.html")


@app.route("/resume")
def resume():
    return render_template("resume.html")


@app.route("/resume-builder")
def resume_builder():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    return render_template(
        "resume-builder.html",
        user_name=user.name
    )


@app.route("/interview")
def interview():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    return render_template(
        "interview.html",
        user_name=user.name
    )


@app.route("/mock_interview")
def mock_interview():
    return render_template("mock_interview.html")


# =========================================================
# MOCK INTERVIEW AI HELPER
# =========================================================

def _mock_interview_json(prompt, max_tokens=1800, temperature=0.35):

    if groq_client is None:

        raise RuntimeError(
            "Mock Interview AI is not configured. Check GROQ_API_KEY."
        )

    response = groq_client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are EduVision AI's professional student mock-interview coach. "
                    "Return valid JSON only, without Markdown fences."
                )
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=temperature,
        max_tokens=max_tokens
    )

    content = (
        response.choices[0].message.content or ""
    ).strip()

    if content.startswith("```"):

        content = content.split("\n", 1)[-1]

        if content.endswith("```"):
            content = content[:-3]

        content = content.strip()

        if content.lower().startswith("json"):
            content = content[4:].strip()

    try:

        return json.loads(content)

    except (json.JSONDecodeError, TypeError):

        start = content.find("{")
        end = content.rfind("}")

        if start >= 0 and end > start:

            try:
                return json.loads(content[start:end + 1])

            except json.JSONDecodeError:
                pass

        raise RuntimeError("The AI returned an unreadable response.")


def _mock_interview_error(message, status=400):

    return jsonify({
        "success": False,
        "error": message
    }), status


# =========================================================
# MOCK INTERVIEW QUESTION GENERATION
# =========================================================

@app.route("/api/mock-interview/generate-questions", methods=["POST"])
def mock_interview_generate_questions():

    if not get_logged_in_user():
        return _mock_interview_error("Please log in.", 401)

    data = request.get_json(silent=True) or {}

    role = str(
        data.get("role", "Software Developer")
    ).strip()

    topic = str(
        data.get("topic", "Mixed Technical Topics")
    ).strip()

    difficulty = str(
        data.get("difficulty", "intermediate")
    )

    try:
        count = int(data.get("count", 10))

    except (TypeError, ValueError):
        count = 10

    if not role:
        return _mock_interview_error("Please choose a target role.")

    if not topic:
        topic = "Mixed Technical Topics"

    if difficulty not in {
        "beginner", "intermediate", "advanced",
        "easy", "medium", "hard"
    }:
        difficulty = "intermediate"

    count = max(3, min(count, 20))

    prompt = f"""
Create exactly {count} original multiple-choice interview questions.
Target role: {role}
Topic: {topic}
Difficulty: {difficulty}

Return JSON:
{{"questions":[{{"question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"...","example":"..."}}]}}

Each question must have four distinct options.
correctIndex must be from 0 to 3.
Return exactly {count} questions.
"""

    try:

        result = _mock_interview_json(
            prompt,
            max_tokens=min(6500, 350 * count)
        )

        questions = (
            result.get("questions", [])
            if isinstance(result, dict)
            else []
        )

        clean_questions = []

        for item in questions:

            if not isinstance(item, dict):
                continue

            question = item.get("question")
            options = item.get("options")

            try:
                correct_index = int(item.get("correctIndex"))

            except (TypeError, ValueError):
                continue

            if (
                isinstance(question, str)
                and question.strip()
                and isinstance(options, list)
                and len(options) == 4
                and all(
                    isinstance(option, str) and option.strip()
                    for option in options
                )
                and 0 <= correct_index <= 3
            ):

                clean_questions.append({
                    "question": question.strip(),
                    "options": [option.strip() for option in options],
                    "correctIndex": correct_index,
                    "explanation": str(item.get("explanation", "")),
                    "example": str(item.get("example", ""))
                })

        if len(clean_questions) < 3:

            return _mock_interview_error(
                "The AI could not create enough valid questions.",
                502
            )

        return jsonify({
            "success": True,
            "role": role,
            "topic": topic,
            "difficulty": difficulty,
            "questions": clean_questions[:count]
        })

    except Exception:

        app.logger.exception(
            "Mock Interview question generation failed."
        )

        return _mock_interview_error(
            "Unable to generate questions. Please try again.",
            503
        )


# =========================================================
# MOCK INTERVIEW ANSWER EVALUATION
# =========================================================

@app.route("/api/mock-interview/evaluate-answer", methods=["POST"])
def mock_interview_evaluate_answer():

    if not get_logged_in_user():
        return _mock_interview_error("Please log in.", 401)

    data = request.get_json(silent=True) or {}

    role = str(data.get("role", "Software Developer"))[:160]

    interview_type = str(
        data.get("interviewType", "Technical")
    )[:100]

    experience = str(
        data.get("experience", "Entry level")
    )[:100]

    question = data.get("question", "")
    answer = data.get("answer", "")
    history = data.get("history", [])

    if not isinstance(question, str) or not question.strip():

        return _mock_interview_error(
            "The interview question is missing."
        )

    if not isinstance(answer, str) or not answer.strip():

        return _mock_interview_error(
            "Please enter or speak your answer."
        )

    if len(answer) > 12000:

        return _mock_interview_error(
            "Please keep your answer under 12,000 characters."
        )

    if not isinstance(history, list):
        history = []

    history_text = "\n".join(
        f"Q: {str(item.get('question', ''))[:500]}\n"
        f"A: {str(item.get('answer', ''))[:1500]}"
        for item in history[-6:]
        if isinstance(item, dict)
    )

    prompt = f"""
Evaluate this student's mock interview answer.

Role: {role}
Interview type: {interview_type}
Experience: {experience}

Previous context:
{history_text or "No previous answers."}

Question: {question.strip()}
Student answer: {answer.strip()}

Return JSON:
{{
"feedback":"Specific feedback",
"communicationScore":0,
"relevanceScore":0,
"technicalScore":0,
"overallScore":0,
"strengths":["..."],
"improvements":["..."],
"sampleAnswer":"...",
"followUpQuestion":"..."
}}

Scores must be integers from 0 to 100 and must reflect the actual answer.
"""

    try:

        result = _mock_interview_json(
            prompt,
            max_tokens=1400
        )

        def score(key):

            try:
                return max(
                    0,
                    min(100, int(float(result.get(key, 0))))
                )

            except (TypeError, ValueError):
                return 0

        return jsonify({
            "success": True,
            "feedback": str(result.get("feedback", "")),
            "communicationScore": score("communicationScore"),
            "relevanceScore": score("relevanceScore"),
            "technicalScore": score("technicalScore"),
            "overallScore": score("overallScore"),
            "strengths": result.get("strengths", []),
            "improvements": result.get("improvements", []),
            "sampleAnswer": str(result.get("sampleAnswer", "")),
            "followUpQuestion": str(result.get("followUpQuestion", ""))
        })

    except Exception:

        app.logger.exception(
            "Mock Interview evaluation failed."
        )

        return _mock_interview_error(
            "Unable to evaluate the answer.",
            503
        )


# =========================================================
# MOCK INTERVIEW FINAL REPORT
# =========================================================

@app.route("/api/mock-interview/final-report", methods=["POST"])
def mock_interview_final_report():

    user = get_logged_in_user()

    if not user:
        return _mock_interview_error("Please log in.", 401)

    data = request.get_json(silent=True) or {}

    role = str(
        data.get("role", "Software Developer")
    )[:160]

    interview_type = str(
        data.get("interviewType", "Technical")
    )[:100]

    experience = str(
        data.get("experience", "Entry level")
    )[:100]

    answers = data.get("answers", [])

    if not isinstance(answers, list) or not answers:

        return _mock_interview_error(
            "There are no interview answers to summarize."
        )

    answers = [
        item for item in answers[:30]
        if isinstance(item, dict)
    ]

    transcript = "\n\n".join(
        f"Question: {str(item.get('question', ''))[:700]}\n"
        f"Answer: {str(item.get('answer', ''))[:1800]}\n"
        f"Feedback: {str(item.get('feedback', ''))[:800]}"
        for item in answers
    )

    prompt = f"""
Create a constructive mock interview report.

Role: {role}
Interview type: {interview_type}
Experience: {experience}

Transcript:
{transcript}

Return JSON:
{{
"overallScore":0,
"summary":"...",
"strengths":["..."],
"improvements":["..."],
"actionPlan":["..."],
"closingAdvice":"..."
}}

Score must be between 0 and 100.
"""

    try:

        result = _mock_interview_json(
            prompt,
            max_tokens=1600
        )

        try:

            score = max(
                0,
                min(100, int(float(result.get("overallScore", 0))))
            )

        except (TypeError, ValueError):
            score = 0

        interview_id = data.get("interview_id")

        record_user_activity(
            user_id=user.id,
            activity_type="interview_completed",
            reference_id=(
                f"interview:{interview_id}"
                if interview_id is not None
                else None
            )
        )

        db.session.commit()

        return jsonify({
            "success": True,
            "overallScore": score,
            "summary": str(result.get("summary", "")),
            "strengths": result.get("strengths", []),
            "improvements": result.get("improvements", []),
            "actionPlan": result.get("actionPlan", []),
            "closingAdvice": str(result.get("closingAdvice", "")),
            "answeredCount": len([
                item for item in answers
                if str(item.get("answer", "")).strip()
            ])
        })

    except Exception:

        db.session.rollback()

        app.logger.exception(
            "Mock Interview final report failed."
        )

        return _mock_interview_error(
            "Unable to generate the final report.",
            503
        )


# =========================================================
# EXISTING AI ASSISTANT - STREAMING API
# =========================================================

@app.route("/api/ai-assistant", methods=["POST"])
def ai_assistant_api():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in to use EduVision AI."
        }), 401

    if groq_client is None:

        return jsonify({
            "success": False,
            "error": "EduVision AI is not configured. Check GROQ_API_KEY."
        }), 503

    uploaded_file = None

    if (
        request.content_type
        and request.content_type.startswith("multipart/form-data")
    ):

        message = request.form.get("message", "")
        conversation_id = request.form.get("conversation_id")
        uploaded_file = request.files.get("file")

    else:

        data = request.get_json(silent=True) or {}

        message = data.get("message", "")
        conversation_id = data.get("conversation_id")

    if not isinstance(message, str):

        return jsonify({
            "success": False,
            "error": "Invalid message format."
        }), 400

    message = message.strip()

    if not message and uploaded_file and uploaded_file.filename:

        message = (
            "Please analyze the attached file "
            "and explain its important points."
        )

    if not message and not uploaded_file:

        return jsonify({
            "success": False,
            "error": "Please enter a message or attach a file."
        }), 400

    if len(message) > 10000:

        return jsonify({
            "success": False,
            "error": "Your message is too long."
        }), 400

    saved_attachment_path = None
    attachment_name = None
    attachment_type = None
    attachment_text = ""

    if uploaded_file and uploaded_file.filename:

        safe_filename = secure_filename(
            uploaded_file.filename.strip()
        )

        extension = get_file_extension(safe_filename)

        if (
            not safe_filename
            or extension not in ALLOWED_ATTACHMENT_EXTENSIONS
        ):

            return jsonify({
                "success": False,
                "error": "Unsupported or invalid attachment."
            }), 400

        unique_filename = (
            f"{int(time.time() * 1000)}_{safe_filename}"
        )

        saved_attachment_path = os.path.join(
            app.config["UPLOAD_FOLDER"],
            unique_filename
        )

        try:

            uploaded_file.save(saved_attachment_path)

            attachment_text = extract_attachment_text(
                saved_attachment_path,
                extension
            )

            if len(attachment_text) > 30000:
                attachment_text = attachment_text[:30000]

            if not attachment_text.strip():

                raise RuntimeError(
                    "No readable text was found in the attachment."
                )

        except Exception as error:

            if (
                saved_attachment_path
                and os.path.exists(saved_attachment_path)
            ):
                os.remove(saved_attachment_path)

            return jsonify({
                "success": False,
                "error": str(error)
            }), 400

        attachment_name = safe_filename
        attachment_type = uploaded_file.mimetype or extension

    conversation = None

    if conversation_id:

        try:
            conversation_id = int(conversation_id)

        except (TypeError, ValueError):

            return jsonify({
                "success": False,
                "error": "Invalid conversation."
            }), 400

        conversation = Conversation.query.filter_by(
            id=conversation_id,
            user_id=user.id
        ).first()

        if conversation is None:

            return jsonify({
                "success": False,
                "error": "Conversation not found."
            }), 404

    if conversation is None:

        title_source = attachment_name or message

        title = title_source[:60].strip()

        if len(title_source) > 60:
            title += "..."

        conversation = Conversation(
            user_id=user.id,
            title=title or "New Chat"
        )

        db.session.add(conversation)
        db.session.commit()

    previous_messages = Message.query.filter_by(
        conversation_id=conversation.id
    ).order_by(
        Message.created_at.asc()
    ).all()

    system_prompt = f"""
You are EduVision AI, an intelligent educational assistant
inside the EduVision AI learning platform.

You are helping {user.name}.

Help with:
- Educational concepts
- Programming and debugging
- Study planning
- Interview preparation
- Resume learning
- Career-related learning

Explain difficult topics step by step.
Use examples when helpful.
Be friendly, professional and accurate.
Never claim to be human.
"""

    groq_messages = [{
        "role": "system",
        "content": system_prompt
    }]

    for old_message in previous_messages[-30:]:

        if (
            old_message.role in ("user", "assistant")
            and old_message.content
        ):

            groq_messages.append({
                "role": old_message.role,
                "content": old_message.content
            })

    current_message = message

    if attachment_name:

        current_message += (
            f"\n\nATTACHED FILE: {attachment_name}\n"
            f"FILE CONTENT:\n{attachment_text}"
        )

    groq_messages.append({
        "role": "user",
        "content": current_message
    })

    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=message,
        message_type="file" if attachment_name else "text",
        attachment_path=saved_attachment_path,
        attachment_type=attachment_type
    )

    db.session.add(user_message)

    conversation.updated_at = datetime.utcnow()

    db.session.commit()

    current_conversation_id = conversation.id

    def generate_response():

        full_response = ""

        try:

            response = groq_client.chat.completions.create(
                model=GROQ_MODEL,
                messages=groq_messages,
                stream=True,
                temperature=0.4,
                max_tokens=512
            )

            yield json.dumps({
                "type": "start",
                "success": True,
                "conversation_id": current_conversation_id
            }) + "\n"

            for chunk in response:

                if not chunk.choices:
                    continue

                chunk_text = chunk.choices[0].delta.content or ""

                if not chunk_text:
                    continue

                full_response += chunk_text

                yield json.dumps({
                    "type": "token",
                    "content": chunk_text
                }) + "\n"

            full_response = full_response.strip()

            if not full_response:

                yield json.dumps({
                    "type": "error",
                    "success": False,
                    "error": "EduVision AI returned an empty response."
                }) + "\n"

                return

            with app.app_context():

                conversation_to_update = db.session.get(
                    Conversation,
                    current_conversation_id
                )

                if conversation_to_update:

                    db.session.add(Message(
                        conversation_id=current_conversation_id,
                        role="assistant",
                        content=full_response,
                        message_type="text"
                    ))

                    conversation_to_update.updated_at = datetime.utcnow()

                    db.session.commit()

                db.session.remove()

            yield json.dumps({
                "type": "done",
                "success": True,
                "conversation_id": current_conversation_id
            }) + "\n"

        except Exception:

            app.logger.exception(
                "AI Assistant streaming error."
            )

            try:

                with app.app_context():

                    failed_conversation = db.session.get(
                        Conversation,
                        current_conversation_id
                    )

                    if failed_conversation:

                        failed_message = Message.query.filter_by(
                            conversation_id=current_conversation_id,
                            role="user",
                            content=message
                        ).order_by(
                            Message.id.desc()
                        ).first()

                        if failed_message:
                            db.session.delete(failed_message)

                        db.session.commit()

                    db.session.remove()

            except Exception:

                app.logger.exception(
                    "AI Assistant cleanup failed."
                )

            yield json.dumps({
                "type": "error",
                "success": False,
                "error": (
                    "EduVision AI could not connect to the AI service. "
                    "Please try again."
                )
            }) + "\n"

    return Response(
        stream_with_context(generate_response()),
        content_type="application/x-ndjson; charset=utf-8",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive"
        }
    )


# =========================================================
# EXISTING AI ASSISTANT CONVERSATION HISTORY
# =========================================================

@app.route("/api/conversations", methods=["GET"])
def get_conversations():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    conversations = Conversation.query.filter_by(
        user_id=user.id
    ).order_by(
        Conversation.updated_at.desc()
    ).all()

    return jsonify({
        "success": True,
        "conversations": [
            {
                "id": item.id,
                "title": item.title,
                "created_at": item.created_at.isoformat(),
                "updated_at": item.updated_at.isoformat()
            }
            for item in conversations
        ]
    })


@app.route("/api/conversations", methods=["POST"])
def create_conversation():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    conversation = Conversation(
        user_id=user.id,
        title="New Chat"
    )

    db.session.add(conversation)
    db.session.commit()

    return jsonify({
        "success": True,
        "conversation": {
            "id": conversation.id,
            "title": conversation.title,
            "created_at": conversation.created_at.isoformat(),
            "updated_at": conversation.updated_at.isoformat()
        }
    })


@app.route("/api/conversations/<int:conversation_id>", methods=["GET"])
def get_conversation(conversation_id):

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    conversation = Conversation.query.filter_by(
        id=conversation_id,
        user_id=user.id
    ).first()

    if not conversation:

        return jsonify({
            "success": False,
            "error": "Conversation not found."
        }), 404

    return jsonify({
        "success": True,
        "conversation": {
            "id": conversation.id,
            "title": conversation.title,
            "created_at": conversation.created_at.isoformat(),
            "updated_at": conversation.updated_at.isoformat(),
            "messages": [
                {
                    "id": item.id,
                    "role": item.role,
                    "content": item.content,
                    "message_type": item.message_type,
                    "created_at": item.created_at.isoformat()
                }
                for item in conversation.messages
            ]
        }
    })


@app.route("/api/conversations/<int:conversation_id>", methods=["DELETE"])
def delete_conversation(conversation_id):

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    conversation = Conversation.query.filter_by(
        id=conversation_id,
        user_id=user.id
    ).first()

    if not conversation:

        return jsonify({
            "success": False,
            "error": "Conversation not found."
        }), 404

    db.session.delete(conversation)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Conversation deleted successfully."
    })


# =========================================================
# CODING PRACTICE EXECUTION ENGINE
# =========================================================

CODING_TIMEOUT_SECONDS = 5
CODING_MAX_CODE_LENGTH = 20000

BLOCKED_IMPORTS = {
    "os", "sys", "subprocess", "socket", "pathlib", "shutil",
    "requests", "urllib", "http", "ftplib", "telnetlib", "ctypes",
    "multiprocessing", "threading", "signal", "pickle", "marshal",
    "builtins"
}

BLOCKED_FUNCTIONS = {
    "eval", "exec", "compile", "open", "__import__"
}


def _coding_error(
    error_type,
    message,
    explanation,
    fix,
    line=None,
    column=None,
    traceback_text="",
    expected_output=None,
    output="",
    corrected_code=""
):

    result = {
        "success": False,
        "passed": False,
        "error_type": error_type,
        "error_message": str(message),
        "error": str(message),
        "explanation": explanation,
        "fix": fix,
        "traceback": traceback_text,
        "output": output,
        "stdout": output,
        "console_output": output,
        "expected_output": expected_output,
        "corrected_code": corrected_code
    }

    if line is not None:
        result["line"] = line

    if column is not None:
        result["column"] = column

    return result


def explain_python_error(error_type, error_message):

    explanations = {

        "NameError": (
            "Python cannot find a variable or function with that name.",
            "Check the spelling and make sure the variable is defined."
        ),

        "TypeError": (
            "An operation was used with an incompatible data type.",
            "Check the types of the values used in the operation."
        ),

        "IndexError": (
            "Your code tried to access a list index that does not exist.",
            "Check the list length and index value."
        ),

        "KeyError": (
            "The requested dictionary key does not exist.",
            "Check that the key is present before accessing it."
        ),

        "ValueError": (
            "A value was not valid for the requested operation.",
            "Validate the input before converting or processing it."
        ),

        "ZeroDivisionError": (
            "Your program attempted to divide by zero.",
            "Check that the denominator is not zero."
        ),

        "IndentationError": (
            "Python found an indentation problem.",
            "Use consistent indentation, preferably four spaces."
        ),

        "SyntaxError": (
            "Python found invalid syntax.",
            "Check brackets, colons, quotes and indentation."
        ),

        "AttributeError": (
            "An object does not have the requested attribute.",
            "Check the object type and attribute name."
        )
    }

    explanation, fix = explanations.get(
        error_type,
        (
            "The program encountered a runtime error.",
            "Review the traceback and check the relevant code."
        )
    )

    return {
        "explanation": explanation,
        "fix": fix
    }


def validate_coding_python(code):

    if not isinstance(code, str):

        return _coding_error(
            "ValidationError",
            "Code must be provided as text.",
            "The editor did not send code as text.",
            "Enter valid Python code."
        )

    if not code.strip():

        return _coding_error(
            "EmptyCodeError",
            "No Python code was provided.",
            "The editor is empty.",
            "Write code and try again."
        )

    if len(code) > CODING_MAX_CODE_LENGTH:

        return _coding_error(
            "CodeTooLongError",
            "Your code is too long.",
            "The code length limit was reached.",
            f"Keep code under {CODING_MAX_CODE_LENGTH} characters."
        )

    try:

        tree = ast.parse(
            code,
            filename="solution.py",
            mode="exec"
        )

    except (SyntaxError, IndentationError) as error:

        return _coding_error(
            type(error).__name__,
            error.msg,
            f"Python found invalid syntax on line {error.lineno or 0}.",
            "Check colons, brackets, quotes, commas and indentation.",
            line=error.lineno,
            column=error.offset
        )

    for node in ast.walk(tree):

        if isinstance(node, ast.Import):

            for alias in node.names:

                name = alias.name.split(".")[0]

                if name in BLOCKED_IMPORTS:

                    return _coding_error(
                        "SecurityError",
                        f"Import '{name}' is not allowed.",
                        "This runner blocks selected system and network imports.",
                        "Remove the restricted import."
                    )

        elif isinstance(node, ast.ImportFrom):

            name = (node.module or "").split(".")[0]

            if name in BLOCKED_IMPORTS:

                return _coding_error(
                    "SecurityError",
                    f"Import '{name}' is not allowed.",
                    "This runner blocks selected system and network imports.",
                    "Remove the restricted import."
                )

        elif (
            isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
        ):

            if node.func.id in BLOCKED_FUNCTIONS:

                return _coding_error(
                    "SecurityError",
                    f"Function '{node.func.id}()' is not allowed.",
                    "This runner blocks selected dynamic execution and file access.",
                    "Use standard language operations instead."
                )

    return {"valid": True}


def execute_python_code(code, expected_output=None, stdin_data=""):

    validation = validate_coding_python(code)

    if not validation.get("valid"):
        return validation

    temp_directory = tempfile.mkdtemp(
        prefix="eduvision_coding_"
    )

    script_path = os.path.join(
        temp_directory,
        "solution.py"
    )

    try:

        with open(
            script_path,
            "w",
            encoding="utf-8"
        ) as file:

            file.write(code)

        safe_environment = {
            "PATH": os.environ.get("PATH", ""),
            "PYTHONIOENCODING": "utf-8",
            "PYTHONUTF8": "1",
            "PYTHONNOUSERSITE": "1"
        }

        completed = subprocess.run(
            [sys.executable, "-I", "-S", script_path],
            cwd=temp_directory,
            input=stdin_data if isinstance(stdin_data, str) else "",
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=CODING_TIMEOUT_SECONDS,
            env=safe_environment
        )

        stdout = completed.stdout or ""
        stderr = completed.stderr or ""

        display_output = stdout.rstrip("\r\n")

        if completed.returncode != 0:

            error_text = (
                stderr.strip()
                or "The program exited with an error."
            )

            known_errors = [
                "IndentationError", "SyntaxError", "NameError",
                "TypeError", "IndexError", "KeyError", "ValueError",
                "ZeroDivisionError", "AttributeError", "ImportError",
                "ModuleNotFoundError", "RecursionError", "RuntimeError",
                "OverflowError"
            ]

            error_type = next(
                (
                    name for name in known_errors
                    if name in error_text
                ),
                "RuntimeError"
            )

            explanation = explain_python_error(
                error_type,
                error_text
            )

            import re

            match = re.search(
                r"line (\d+)",
                error_text
            )

            return _coding_error(
                error_type,
                error_text,
                explanation["explanation"],
                explanation["fix"],
                line=int(match.group(1)) if match else None,
                traceback_text=error_text,
                expected_output=expected_output,
                output=display_output
            )

        expected = (
            None
            if expected_output is None
            else str(expected_output).strip()
        )

        passed = (
            expected is not None
            and display_output.strip() == expected
        )

        return {
            "success": True,
            "passed": passed,
            "output": display_output,
            "stdout": display_output,
            "console_output": display_output,
            "stderr": stderr.strip(),
            "expected_output": expected,
            "error_type": None,
            "error_message": None,
            "error": None,
            "message": (
                "All required tests passed."
                if passed
                else "Code executed successfully."
                if expected is None
                else "Code executed, but the output does not match the expected output."
            ),
            "exit_code": completed.returncode
        }

    except subprocess.TimeoutExpired:

        return _coding_error(
            "TimeoutError",
            "Your program took too long to finish.",
            "The runner stopped the program after the time limit.",
            "Check for infinite loops or reduce repeated work.",
            expected_output=expected_output
        )

    except Exception as error:

        app.logger.exception(
            "Coding execution failed."
        )

        return _coding_error(
            type(error).__name__,
            str(error),
            "The Coding Lab backend encountered an execution error.",
            "Check the Flask terminal for details.",
            expected_output=expected_output
        )

    finally:

        shutil.rmtree(
            temp_directory,
            ignore_errors=True
        )


def get_coding_request_data():

    data = request.get_json(silent=True) or {}

    code = data.get("code", "")

    language = str(
        data.get("language", "python")
    ).strip().lower()

    if language not in {"python", "py"}:

        message = (
            f"Real execution for '{language}' is not connected yet."
        )

        return {
            "success": False,
            "error_type": "LanguageNotSupported",
            "error_message": message,
            "error": message,
            "explanation": "The current execution engine is configured for Python.",
            "fix": "Choose Python in the language selector."
        }

    if not isinstance(code, str):

        return {
            "success": False,
            "error_type": "ValidationError",
            "error_message": "Invalid code format.",
            "error": "Invalid code format."
        }

    return {
        "success": True,
        "code": code,
        "language": "python",
        "expected_output": data.get("expected_output"),
        "input": (
            data.get("input", "")
            if isinstance(data.get("input", ""), str)
            else ""
        ),
        "title": data.get("title", "Coding Problem"),
        "problem_id": data.get("problem_id")
    }


@app.route("/api/coding/run", methods=["POST"])
def coding_run():

    if not get_logged_in_user():

        return jsonify({
            "success": False,
            "error_type": "AuthenticationError",
            "error_message": "Please log in to use Coding Lab.",
            "error": "Please log in to use Coding Lab.",
            "output": "",
            "stdout": "",
            "console_output": ""
        }), 401

    data = get_coding_request_data()

    if not data["success"]:
        return jsonify(data), 400

    result = execute_python_code(
        data["code"],
        data["expected_output"],
        data["input"]
    )

    result.update({
        "problem_id": data["problem_id"],
        "title": data["title"],
        "mode": "run"
    })

    return jsonify(result)


@app.route("/api/coding/submit", methods=["POST"])
def coding_submit():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error_type": "AuthenticationError",
            "error_message": "Please log in to submit a solution.",
            "error": "Please log in to submit a solution.",
            "output": "",
            "stdout": "",
            "console_output": ""
        }), 401

    data = get_coding_request_data()

    if not data["success"]:
        return jsonify(data), 400

    result = execute_python_code(
        data["code"],
        data["expected_output"],
        data["input"]
    )

    result.update({
        "problem_id": data["problem_id"],
        "title": data["title"],
        "mode": "submit"
    })

    if result.get("success") and result.get("passed"):

        result["message"] = (
            "Excellent! Your solution passed the required test case."
        )

    elif result.get("success") and data["expected_output"] is None:

        result["message"] = (
            "Your code ran, but no expected output was supplied for test verification."
        )

    elif result.get("success"):

        result["message"] = (
            "Your code executed, but the output does not match the expected answer."
        )

    if result.get("success") and result.get("passed"):

        problem_id = data.get("problem_id")

        reference_id = (
            f"coding:{problem_id}"
            if problem_id is not None
            else (
                "coding-title:"
                + str(data.get("title", "Coding Problem")).strip().lower()
            )
        )

        record_user_activity(
            user_id=user.id,
            activity_type="coding_solved",
            reference_id=reference_id
        )

        db.session.commit()

    return jsonify(result)


@app.route("/api/coding-practice/execute", methods=["POST"])
def coding_practice_execute():

    user = get_logged_in_user()

    if not user:

        message = "Please log in to use Coding Lab."

        return jsonify({
            "success": False,
            "passed": False,
            "error_type": "AuthenticationError",
            "error_message": message,
            "error": message,
            "explanation": "Coding execution requires a logged-in student.",
            "fix": "Log in and reopen Coding Lab.",
            "output": "",
            "stdout": "",
            "console_output": ""
        }), 401

    data = request.get_json(silent=True) or {}

    code = data.get("code", "")

    language = str(
        data.get("language", "python")
    ).strip().lower()

    action = str(
        data.get("action", "")
    ).strip().lower()

    submitted = (
        action == "submit"
        or data.get("submitted") is True
    )

    if language not in {"python", "py"}:

        message = (
            f"Execution for '{language}' is not connected yet."
        )

        return jsonify({
            "success": False,
            "passed": False,
            "error_type": "LanguageNotSupported",
            "error_message": message,
            "error": message,
            "explanation": "The current backend executes Python only.",
            "fix": "Select Python and try again.",
            "output": "",
            "stdout": "",
            "console_output": ""
        }), 400

    if not isinstance(code, str) or not code.strip():

        message = "Enter Python code before running it."

        return jsonify({
            "success": False,
            "passed": False,
            "error_type": "ValidationError",
            "error_message": message,
            "error": message,
            "explanation": "The editor was empty or code was not text.",
            "fix": "Write your solution in the editor and try again.",
            "output": "",
            "stdout": "",
            "console_output": ""
        }), 400

    if len(code) > CODING_MAX_CODE_LENGTH:

        message = (
            f"Code must be {CODING_MAX_CODE_LENGTH} characters or fewer."
        )

        return jsonify({
            "success": False,
            "passed": False,
            "error_type": "CodeTooLongError",
            "error_message": message,
            "error": message,
            "explanation": message,
            "fix": "Remove unnecessary code.",
            "output": "",
            "stdout": "",
            "console_output": ""
        }), 400

    expected_output = data.get("expected_output")
    stdin_data = data.get("input", "")

    if not isinstance(stdin_data, str):
        stdin_data = ""

    result = execute_python_code(
        code,
        expected_output,
        stdin_data
    )

    result.update({
        "problem_id": data.get("problem_id"),
        "title": data.get(
            "problem_title",
            data.get("title", "Coding Problem")
        ),
        "category": data.get("category", ""),
        "mode": "submit" if submitted else "run",
        "action": "submit" if submitted else "run"
    })

    for key in ("output", "stdout", "console_output"):

        value = result.get(key, "")

        result[key] = (
            ""
            if value is None
            else str(value)
        )

    if result.get("success") and expected_output is None:

        result["passed"] = False
        result["expected_output"] = None

        result["message"] = (
            "Your code executed successfully, but no expected output was provided to verify the solution."
            if submitted
            else "Your code executed successfully."
        )

    elif result.get("success") and result.get("passed") and submitted:

        result["message"] = (
            "Excellent! Your solution passed the configured test case."
        )

    elif result.get("success") and not result.get("passed") and submitted:

        result["message"] = (
            "Your code executed, but its output did not match the configured expected output."
        )

    result["display_output"] = result["console_output"]

    result["execution_status"] = (
        "completed"
        if result.get("success")
        else "error"
    )

    if (
        submitted
        and result.get("success")
        and result.get("passed")
    ):

        problem_id = data.get("problem_id")

        reference_id = (
            f"coding:{problem_id}"
            if problem_id is not None
            else (
                "coding-title:"
                + str(
                    data.get(
                        "problem_title",
                        data.get("title", "Coding Problem")
                    )
                ).strip().lower()
            )
        )

        record_user_activity(
            user_id=user.id,
            activity_type="coding_solved",
            reference_id=reference_id
        )

        db.session.commit()

    return jsonify(result)


# =========================================================
# DASHBOARDS
# =========================================================

@app.route("/dashboard")
def dashboard():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    return render_template(
        "dashboard.html",
        user_name=user.name
    )


@app.route("/dashboard-details")
def dashboard_details():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    unread_count = Notification.query.filter_by(
        user_id=user.id,
        is_read=False
    ).count()

    return render_template(
        "dashboard-details.html",
        user_name=user.name,
        unread_notification_count=unread_count
    )


# =========================================================
# DASHBOARD PROGRESS API
# =========================================================

@app.route("/api/dashboard/progress", methods=["GET"])
def get_dashboard_progress():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    activities = UserActivity.query.filter_by(
        user_id=user.id
    ).order_by(
        UserActivity.created_at.desc()
    ).all()

    skills_analyzed = sum(
        item.activity_type == "skill_analysis"
        for item in activities
    )

    problems_solved = sum(
        item.activity_type == "coding_solved"
        for item in activities
    )

    resumes_created = sum(
        item.activity_type == "resume_created"
        for item in activities
    )

    interviews_practiced = sum(
        item.activity_type == "interview_completed"
        for item in activities
    )

    activity_dates = {
        item.created_at.date()
        for item in activities
        if item.created_at
    }

    today = datetime.utcnow().date()

    if today in activity_dates:
        streak_start = today

    elif today - timedelta(days=1) in activity_dates:
        streak_start = today - timedelta(days=1)

    else:
        streak_start = None

    streak_days = 0

    if streak_start:

        current_date = streak_start

        while current_date in activity_dates:

            streak_days += 1

            current_date -= timedelta(days=1)

    week_start = today - timedelta(
        days=today.weekday()
    )

    weekly_activity = []

    for day_number in range(7):

        current_day = week_start + timedelta(
            days=day_number
        )

        weekly_activity.append({
            "day": current_day.strftime("%a"),
            "active": current_day in activity_dates
        })

    return jsonify({
        "success": True,
        "progress": {
            "skills_analyzed": skills_analyzed,
            "problems_solved": problems_solved,
            "resumes_created": resumes_created,
            "interviews_practiced": interviews_practiced,
            "streak_days": streak_days,
            "weekly_activity": weekly_activity
        }
    })


# =========================================================
# NOTIFICATIONS CENTER PAGE
# =========================================================

@app.route("/notification")
def notification():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    # Generate one daily reminder if necessary.
    generate_daily_notifications(user)

    unread_count = Notification.query.filter_by(
        user_id=user.id,
        is_read=False
    ).count()

    return render_template(
        "notifications-center.html",
        user=user,
        user_name=user.name,
        is_admin=is_admin_user(user),
        unread_notification_count=unread_count
    )


# =========================================================
# NOTIFICATIONS API
# =========================================================

@app.route("/api/notifications", methods=["GET"])
def get_user_notifications():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    # Create today's reminder if none exists.
    generate_daily_notifications(user)

    notifications = Notification.query.filter_by(
        user_id=user.id
    ).order_by(
        Notification.created_at.desc()
    ).limit(200).all()

    unread_count = Notification.query.filter_by(
        user_id=user.id,
        is_read=False
    ).count()

    return jsonify({
        "success": True,
        "notifications": [
            notification_to_dict(item)
            for item in notifications
        ],
        "unread_count": unread_count
    })


@app.route("/api/notifications/unread-count", methods=["GET"])
def notification_unread_count():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    count = Notification.query.filter_by(
        user_id=user.id,
        is_read=False
    ).count()

    return jsonify({
        "success": True,
        "unread_count": count
    })


@app.route(
    "/api/notifications/<int:notification_id>/read",
    methods=["POST"]
)
def mark_notification_read(notification_id):

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    item = Notification.query.filter_by(
        id=notification_id,
        user_id=user.id
    ).first()

    if not item:

        return jsonify({
            "success": False,
            "error": "Notification not found."
        }), 404

    item.is_read = True

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Notification marked as read."
    })


@app.route(
    "/api/notifications/<int:notification_id>",
    methods=["DELETE"]
)
def delete_notification(notification_id):

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    item = Notification.query.filter_by(
        id=notification_id,
        user_id=user.id
    ).first()

    if not item:

        return jsonify({
            "success": False,
            "error": "Notification not found."
        }), 404

    db.session.delete(item)

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Notification deleted."
    })


@app.route(
    "/api/notifications/mark-all-read",
    methods=["POST"]
)
def mark_all_notifications_read():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    Notification.query.filter_by(
        user_id=user.id,
        is_read=False
    ).update(
        {"is_read": True},
        synchronize_session=False
    )

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "All notifications marked as read."
    })


@app.route(
    "/api/notifications/clear-all",
    methods=["DELETE"]
)
def clear_all_notifications():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    Notification.query.filter_by(
        user_id=user.id
    ).delete(
        synchronize_session=False
    )

    db.session.commit()

    return jsonify({
        "success": True,
        "message": "All notifications cleared."
    })


# =========================================================
# STUDENT PROBLEM REPORTS
# =========================================================

@app.route("/api/problem-reports", methods=["POST"])
def submit_problem_report():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in before submitting a report."
        }), 401

    data = request.get_json(silent=True) or {}

    module = str(
        data.get("module", "")
    ).strip()

    category = str(
        data.get("category", "")
    ).strip()

    subject = str(
        data.get("subject", "")
    ).strip()

    description = str(
        data.get("description", "")
    ).strip()

    allowed_modules = {
        "Dashboard",
        "Skill Gap Analyzer",
        "Coding Practice",
        "Resume Builder",
        "Mock Interview",
        "Notifications",
        "Login / Account",
        "Other"
    }

    allowed_categories = {
        "Bug or Error",
        "Feature Not Working",
        "AI Response Issue",
        "Login or Account Issue",
        "Design or Display Issue",
        "Suggestion",
        "Other"
    }

    if module not in allowed_modules:

        return jsonify({
            "success": False,
            "error": "Please select a valid EduVision module."
        }), 400

    if category not in allowed_categories:

        return jsonify({
            "success": False,
            "error": "Please select a valid report category."
        }), 400

    if not subject or len(subject) > 200:

        return jsonify({
            "success": False,
            "error": "Enter a subject of up to 200 characters."
        }), 400

    if len(description) < 10 or len(description) > 5000:

        return jsonify({
            "success": False,
            "error": (
                "Description must contain between 10 and 5,000 characters."
            )
        }), 400

    try:

        report = ProblemReport(
            user_id=user.id,
            module=module,
            category=category,
            subject=subject,
            description=description,
            status="pending"
        )

        db.session.add(report)

        db.session.flush()

        create_user_notification(
            user_id=user.id,
            title="Problem report received",
            message=(
                f"Your report #{report.id} was submitted successfully. "
                "The EduVision team can now review it."
            ),
            category="support",
            module=module,
            action_url="/notification"
        )

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Your problem report has been submitted successfully.",
            "report_id": report.id,
            "status": report.status
        }), 201

    except Exception:

        db.session.rollback()

        app.logger.exception(
            "Problem report submission failed."
        )

        return jsonify({
            "success": False,
            "error": "Could not submit your report. Please try again."
        }), 500


@app.route("/api/problem-reports/my", methods=["GET"])
def get_my_problem_reports():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in."
        }), 401

    reports = ProblemReport.query.filter_by(
        user_id=user.id
    ).order_by(
        ProblemReport.created_at.desc()
    ).all()

    return jsonify({
        "success": True,
        "reports": [
            {
                "id": report.id,
                "module": report.module,
                "category": report.category,
                "subject": report.subject,
                "description": report.description,
                "status": report.status,
                "admin_response": report.admin_response or "",
                "created_at": report.created_at.isoformat(),
                "updated_at": report.updated_at.isoformat()
            }
            for report in reports
        ]
    })


# =========================================================
# ADMIN PROBLEM REPORT INBOX
# =========================================================

@app.route(
    "/api/admin/problem-reports",
    methods=["GET"]
)
def admin_get_problem_reports():

    admin, error_response = require_admin()

    if error_response:
        return error_response

    status_filter = request.args.get(
        "status",
        ""
    ).strip().lower()

    query = ProblemReport.query

    if status_filter in {
        "pending",
        "in_progress",
        "resolved"
    }:

        query = query.filter_by(
            status=status_filter
        )

    reports = query.order_by(
        ProblemReport.created_at.desc()
    ).limit(500).all()

    return jsonify({
        "success": True,
        "reports": [
            {
                "id": report.id,
                "student_name": (
                    report.user.name
                    if report.user
                    else "Unknown"
                ),
                "student_email": (
                    report.user.email
                    if report.user
                    else ""
                ),
                "module": report.module,
                "category": report.category,
                "subject": report.subject,
                "description": report.description,
                "status": report.status,
                "admin_response": report.admin_response or "",
                "created_at": report.created_at.isoformat(),
                "updated_at": report.updated_at.isoformat()
            }
            for report in reports
        ]
    })


@app.route(
    "/api/admin/problem-reports/<int:report_id>",
    methods=["PATCH"]
)
def admin_update_problem_report(report_id):

    admin, error_response = require_admin()

    if error_response:
        return error_response

    data = request.get_json(silent=True) or {}

    report = db.session.get(
        ProblemReport,
        report_id
    )

    if not report:

        return jsonify({
            "success": False,
            "error": "Problem report not found."
        }), 404

    new_status = str(
        data.get("status", report.status)
    ).strip().lower()

    admin_response = data.get(
        "admin_response",
        report.admin_response or ""
    )

    if new_status not in {
        "pending",
        "in_progress",
        "resolved"
    }:

        return jsonify({
            "success": False,
            "error": "Invalid report status."
        }), 400

    if (
        not isinstance(admin_response, str)
        or len(admin_response) > 5000
    ):

        return jsonify({
            "success": False,
            "error": "Admin response must be under 5,000 characters."
        }), 400

    try:

        old_status = report.status

        old_response = (
            report.admin_response or ""
        )

        report.status = new_status

        report.admin_response = (
            admin_response.strip() or None
        )

        report.updated_at = datetime.utcnow()

        if (
            report.admin_response
            and (
                report.admin_response != old_response
                or new_status != old_status
            )
        ):

            report.responded_at = datetime.utcnow()

            create_user_notification(
                user_id=report.user_id,
                title=f"Update on problem report #{report.id}",
                message=(
                    f"Your report about {report.module} is now "
                    f"{new_status.replace('_', ' ')}. "
                    f"Admin response: {report.admin_response}"
                ),
                category="support",
                module=report.module,
                action_url="/notification"
            )

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Problem report updated successfully.",
            "status": report.status
        })

    except Exception:

        db.session.rollback()

        app.logger.exception(
            "Admin report update failed."
        )

        return jsonify({
            "success": False,
            "error": "Could not update the report."
        }), 500


# =========================================================
# AI SUPPORT CHAT
# =========================================================

@app.route("/api/support/chat", methods=["POST"])
def support_chat():

    user = get_logged_in_user()

    if not user:

        return jsonify({
            "success": False,
            "error": "Please log in to use AI Support."
        }), 401

    if groq_client is None:

        return jsonify({
            "success": False,
            "error": (
                "AI Support is unavailable. "
                "Check your Groq API configuration."
            )
        }), 503

    data = request.get_json(silent=True) or {}

    message = data.get("message", "")
    conversation_id = data.get("conversation_id")

    if not isinstance(message, str):

        return jsonify({
            "success": False,
            "error": "Invalid message."
        }), 400

    message = message.strip()

    if not message or len(message) > 5000:

        return jsonify({
            "success": False,
            "error": (
                "Enter a message between 1 and 5,000 characters."
            )
        }), 400

    conversation = None

    if conversation_id is not None:

        try:
            conversation_id = int(conversation_id)

        except (TypeError, ValueError):

            return jsonify({
                "success": False,
                "error": "Invalid support conversation."
            }), 400

        conversation = SupportConversation.query.filter_by(
            id=conversation_id,
            user_id=user.id
        ).first()

        if not conversation:

            return jsonify({
                "success": False,
                "error": "Support conversation not found."
            }), 404

    try:

        if conversation is None:

            conversation = SupportConversation(
                user_id=user.id,
                title=message[:60]
            )

            db.session.add(conversation)

            db.session.flush()

        previous_messages = SupportMessage.query.filter_by(
            conversation_id=conversation.id
        ).order_by(
            SupportMessage.created_at.asc()
        ).all()

        ai_messages = [{
            "role": "system",
            "content": f"""
You are EduVision AI Support, the technical support assistant
inside the EduVision AI application.

You are helping student {user.name}.

You can help explain and troubleshoot:
- Dashboard
- Skill Gap Analyzer
- Coding Practice
- Resume Builder
- Mock Interview
- Notifications
- Login and registration
- Profile

Give clear, numbered steps when troubleshooting.
Explain likely causes of errors and safe diagnostic steps.
Use simple language suitable for students.
Never claim you changed files, fixed accounts or performed actions.
Never request passwords, OTPs or API keys.
If administrator attention is needed, suggest Report a Problem.
Do not invent features or claim that an issue is fixed without verification.
"""
        }]

        for old in previous_messages[-16:]:

            if old.role in {"user", "assistant"}:

                ai_messages.append({
                    "role": old.role,
                    "content": old.content
                })

        ai_messages.append({
            "role": "user",
            "content": message
        })

        response = groq_client.chat.completions.create(
            model=GROQ_MODEL,
            messages=ai_messages,
            temperature=0.35,
            max_tokens=1000
        )

        answer = (
            response.choices[0].message.content or ""
        ).strip()

        if not answer:

            raise RuntimeError(
                "The AI returned an empty response."
            )

        db.session.add(SupportMessage(
            conversation_id=conversation.id,
            role="user",
            content=message
        ))

        db.session.add(SupportMessage(
            conversation_id=conversation.id,
            role="assistant",
            content=answer
        ))

        conversation.updated_at = datetime.utcnow()

        db.session.commit()

        return jsonify({
            "success": True,
            "answer": answer,
            "conversation_id": conversation.id
        })

    except Exception:

        db.session.rollback()

        app.logger.exception(
            "EduVision AI Support error."
        )

        return jsonify({
            "success": False,
            "error": (
                "AI Support could not process your message. "
                "Please try again."
            )
        }), 503


# =========================================================
# USER MANAGEMENT PAGE
# =========================================================

@app.route("/user-management")
def user_management():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    return render_template("user-management.html")


# =========================================================
# LOGIN
# =========================================================

@app.route("/login", methods=["GET", "POST"])
def login():

    if request.method == "POST":

        email = request.form.get(
            "email",
            ""
        ).strip()

        password = request.form.get(
            "password",
            ""
        )

        if not email or not password:

            flash(
                "Please enter your email and password.",
                "danger"
            )

            return redirect(url_for("login"))

        user = User.query.filter_by(
            email=email
        ).first()

        if user and user.check_password(password):

            session["user_id"] = user.id
            session["user_name"] = user.name
            session["user_email"] = user.email

            flash(
                f"Welcome back, {user.name}!",
                "success"
            )

            return redirect(
                url_for("dashboard_details")
            )

        flash(
            "Invalid email or password.",
            "danger"
        )

        return redirect(url_for("login"))

    return render_template("login.html")


# =========================================================
# REGISTER
# =========================================================

@app.route("/register", methods=["GET", "POST"])
def register():

    if request.method == "POST":

        name = request.form.get(
            "name",
            ""
        ).strip()

        email = request.form.get(
            "email",
            ""
        ).strip()

        password = request.form.get(
            "password",
            ""
        )

        confirm_password = request.form.get(
            "confirm_password",
            ""
        )

        if not name or not email or not password:

            flash(
                "Please fill in all required fields.",
                "danger"
            )

            return redirect(url_for("register"))

        if password != confirm_password:

            flash(
                "Passwords do not match.",
                "danger"
            )

            return redirect(url_for("register"))

        if len(password) < 6:

            flash(
                "Password must contain at least 6 characters.",
                "danger"
            )

            return redirect(url_for("register"))

        if User.query.filter_by(email=email).first():

            flash(
                "An account with this email already exists.",
                "danger"
            )

            return redirect(url_for("register"))

        try:

            new_user = User(
                name=name,
                email=email
            )

            new_user.set_password(password)

            db.session.add(new_user)

            db.session.flush()

            # Welcome notification for a new account.
            create_user_notification(
                user_id=new_user.id,
                title="Welcome to EduVision AI!",
                message=(
                    f"Welcome, {new_user.name}! "
                    "Explore your dashboard and start building "
                    "your skills with EduVision AI."
                ),
                category="system",
                module="Dashboard",
                action_url="/dashboard-details"
            )

            db.session.commit()

            session["user_id"] = new_user.id
            session["user_name"] = new_user.name
            session["user_email"] = new_user.email

            flash(
                "Account created successfully! Welcome to EduVision AI.",
                "success"
            )

            return redirect(
                url_for("dashboard_details")
            )

        except Exception:

            db.session.rollback()

            app.logger.exception(
                "REGISTRATION ERROR"
            )

            flash(
                "Unable to create your account. Please try again.",
                "danger"
            )

            return redirect(url_for("register"))

    return render_template("register.html")


# =========================================================
# FORGOT PASSWORD
# =========================================================

@app.route("/forgot-password", methods=["GET", "POST"])
def forgot_password():

    if request.method == "POST":

        email = request.form.get(
            "email",
            ""
        ).strip()

        if not email:

            flash(
                "Please enter your registered email address.",
                "danger"
            )

            return redirect(url_for("forgot_password"))

        user = User.query.filter_by(
            email=email
        ).first()

        if user:

            mail_username = app.config.get(
                "MAIL_USERNAME"
            )

            mail_password = app.config.get(
                "MAIL_PASSWORD"
            )

            if not mail_username or not mail_password:

                app.logger.error(
                    "Password reset email configuration is missing."
                )

                flash(
                    "Email service is not configured. Check your .env settings.",
                    "danger"
                )

                return redirect(
                    url_for("forgot_password")
                )

            token = serializer.dumps(
                user.email,
                salt=PASSWORD_RESET_SALT
            )

            reset_path = url_for(
                "reset_password",
                token=token
            )

            reset_url = (
                f"{app.config['PASSWORD_RESET_BASE_URL']}{reset_path}"
            )

            try:

                msg = MailMessage(
                    subject="EduVision AI - Reset Your Password",
                    sender=mail_username,
                    recipients=[user.email]
                )

                msg.body = f"""Hello {user.name},

We received a request to reset your EduVision AI password.

Click the link below to reset your password:

{reset_url}

This link expires in 30 minutes.

If you did not request a password reset, please ignore this email.

Regards,
EduVision AI Team
"""

                mail.send(msg)

            except Exception:

                app.logger.exception(
                    "PASSWORD RESET EMAIL ERROR"
                )

                flash(
                    "Unable to send the reset email right now. "
                    "Please check the Flask terminal.",
                    "danger"
                )

                return redirect(
                    url_for("forgot_password")
                )

        flash(
            "If an account exists with that email, a password reset link has been sent.",
            "success"
        )

        return redirect(
            url_for("forgot_password")
        )

    return render_template("forgot-password.html")


# =========================================================
# RESET PASSWORD
# =========================================================

@app.route("/reset-password/<token>", methods=["GET", "POST"])
def reset_password(token):

    try:

        email = serializer.loads(
            token,
            salt=PASSWORD_RESET_SALT,
            max_age=1800
        )

    except SignatureExpired:

        flash(
            "This password reset link has expired. Please request a new one.",
            "danger"
        )

        return redirect(
            url_for("forgot_password")
        )

    except BadSignature:

        flash(
            "This password reset link is invalid.",
            "danger"
        )

        return redirect(
            url_for("forgot_password")
        )

    user = User.query.filter_by(
        email=email
    ).first()

    if user is None:

        flash(
            "Unable to find that account.",
            "danger"
        )

        return redirect(
            url_for("forgot_password")
        )

    if request.method == "POST":

        password = request.form.get(
            "password",
            ""
        )

        confirm_password = request.form.get(
            "confirm_password",
            ""
        )

        if not password or not confirm_password:

            flash(
                "Please enter and confirm your new password.",
                "danger"
            )

            return redirect(
                url_for("reset_password", token=token)
            )

        if password != confirm_password:

            flash(
                "Passwords do not match.",
                "danger"
            )

            return redirect(
                url_for("reset_password", token=token)
            )

        if len(password) < 6:

            flash(
                "Password must contain at least 6 characters.",
                "danger"
            )

            return redirect(
                url_for("reset_password", token=token)
            )

        try:

            user.set_password(password)

            db.session.commit()

            global password_reset_completed

            password_reset_completed = True

            return render_template(
                "password-updated.html"
            )

        except Exception:

            db.session.rollback()

            app.logger.exception(
                "RESET PASSWORD DATABASE ERROR"
            )

            flash(
                "Unable to update your password. Please try again.",
                "danger"
            )

            return redirect(
                url_for("reset_password", token=token)
            )

    return render_template(
        "reset-password.html",
        token=token
    )


@app.route("/api/check-password-reset")
def check_password_reset():

    global password_reset_completed

    if password_reset_completed:

        password_reset_completed = False

        return jsonify({
            "reset_completed": True
        })

    return jsonify({
        "reset_completed": False
    })


# =========================================================
# LOGOUT
# =========================================================

@app.route("/logout")
def logout():

    session.clear()

    flash(
        "You have been logged out successfully.",
        "success"
    )

    return redirect(
        url_for("login")
    )


# =========================================================
# PROFILE HELPERS
# =========================================================

def get_profile_user():
    return get_logged_in_user()


def get_or_create_profile(user):

    profile = UserProfile.query.filter_by(
        user_id=user.id
    ).first()

    if profile is None:

        profile = UserProfile(
            user_id=user.id
        )

        db.session.add(profile)

        db.session.commit()

    return profile


def profile_to_dict(user, profile):

    skills = []

    if profile.skills:

        try:

            parsed = json.loads(
                profile.skills
            )

            skills = (
                parsed
                if isinstance(parsed, list)
                else []
            )

        except (ValueError, TypeError):

            skills = [
                item.strip()
                for item in profile.skills.split(",")
                if item.strip()
            ]

    photo_url = None

    if profile.photo_filename:

        photo_url = url_for(
            "static",
            filename=(
                "uploads/profile_photos/"
                + profile.photo_filename
            )
        )

    return {
        "id": user.id,
        "name": user.name or "",
        "email": user.email or "",
        "phone": profile.phone or "",
        "location": profile.location or "",
        "bio": profile.bio or "",
        "education_level": profile.education_level or "",
        "field_of_study": profile.field_of_study or "",
        "experience_level": profile.experience_level or "",
        "career_goal": profile.career_goal or "",
        "skills": skills,
        "photo_filename": profile.photo_filename,
        "photo_url": photo_url
    }


# =========================================================
# PROFILE PAGE
# =========================================================

@app.route("/profile")
def profile_page():

    user = get_logged_in_user()

    if not user:
        return redirect(url_for("login"))

    profile = get_or_create_profile(user)

    return render_template(
        "profile.html",
        user_name=user.name,
        user_email=user.email,
        profile=profile_to_dict(user, profile)
    )

# =========================================================
# PROFILE PHOTO UPLOAD CONFIGURATION
# =========================================================

PROFILE_PHOTO_FOLDER = os.path.join(
    app.root_path,
    "static",
    "uploads",
    "profile_photos"
)

os.makedirs(
    PROFILE_PHOTO_FOLDER,
    exist_ok=True
)

PROFILE_ALLOWED_EXTENSIONS = {
    "jpg",
    "jpeg",
    "png",
    "webp",
    "gif"
}

PROFILE_MAX_PHOTO_SIZE = 5 * 1024 * 1024


# =========================================================
# GET PROFILE API
# =========================================================

@app.route("/api/profile", methods=["GET"])
def get_profile():

    user = get_profile_user()

    if not user:

        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    profile = get_or_create_profile(user)

    return jsonify({
        "success": True,

        "user": {
            "name": user.name or "",
            "email": user.email or ""
        },

        "profile": profile_to_dict(user, profile)
    })


# =========================================================
# SAVE PROFILE API
# =========================================================

@app.route(
    "/api/profile",
    methods=["PUT", "POST"]
)
def save_profile():

    user = get_profile_user()

    if not user:

        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    data = request.get_json(silent=True)

    if data is None:
        data = request.form.to_dict()

    profile = get_or_create_profile(user)

    name = str(
        data.get("name", user.name)
    ).strip()

    if not name:

        return jsonify({
            "success": False,
            "message": "Name cannot be empty."
        }), 400

    if len(name) > 100:

        return jsonify({
            "success": False,
            "message": "Name must be at most 100 characters."
        }), 400

    field_limits = {
        "phone": 30,
        "location": 150,
        "bio": 500,
        "education_level": 100,
        "field_of_study": 150,
        "experience_level": 50,
        "career_goal": 200
    }

    aliases = {
        "education": "education_level",
        "experience": "experience_level"
    }

    # Validate fields before changing database values.
    for original_key, value in data.items():

        key = aliases.get(
            original_key,
            original_key
        )

        if key in field_limits:

            value = str(
                value or ""
            ).strip()

            if len(value) > field_limits[key]:

                return jsonify({
                    "success": False,
                    "message": (
                        f"{key.replace('_', ' ').title()} is too long."
                    )
                }), 400

    skills = None

    if "skills" in data:

        skills = data["skills"]

        if isinstance(skills, str):

            skills = [
                item.strip()
                for item in skills.replace(
                    "\n",
                    ","
                ).split(",")
                if item.strip()
            ]

        if not isinstance(skills, list):
            skills = []

        skills = list(dict.fromkeys(
            str(skill).strip()
            for skill in skills
            if str(skill).strip()
        ))

    try:

        user.name = name

        session["user_name"] = name

        # Update profile fields.
        for original_key, value in data.items():

            key = aliases.get(
                original_key,
                original_key
            )

            if key in field_limits:

                value = str(
                    value or ""
                ).strip()

                setattr(
                    profile,
                    key,
                    value or None
                )

        if skills is not None:

            profile.skills = json.dumps(skills)

        db.session.commit()

        return jsonify({
            "success": True,
            "message": "Profile saved successfully!",

            "user": {
                "name": user.name or "",
                "email": user.email or ""
            },

            "profile": profile_to_dict(user, profile)
        })

    except Exception:

        db.session.rollback()

        app.logger.exception(
            "Profile save failed."
        )

        return jsonify({
            "success": False,
            "message": "Could not save your profile."
        }), 500


# =========================================================
# UPLOAD / UPDATE PROFILE PHOTO API
# =========================================================

@app.route(
    "/api/profile/photo",
    methods=["POST"]
)
def upload_profile_photo():

    user = get_profile_user()

    if not user:

        return jsonify({
            "success": False,
            "message": "Please log in first."
        }), 401

    photo = request.files.get("photo")

    if photo is None or not photo.filename:

        return jsonify({
            "success": False,
            "message": "Please select a profile photo."
        }), 400

    original_filename = secure_filename(
        photo.filename
    )

    if "." not in original_filename:

        return jsonify({
            "success": False,
            "message": "Invalid image filename."
        }), 400

    extension = original_filename.rsplit(
        ".",
        1
    )[1].lower()

    if extension not in PROFILE_ALLOWED_EXTENSIONS:

        return jsonify({
            "success": False,
            "message": (
                "Only JPG, JPEG, PNG, WEBP and GIF images are allowed."
            )
        }), 400

    photo_data = photo.stream.read(
        PROFILE_MAX_PHOTO_SIZE + 1
    )

    if not photo_data:

        return jsonify({
            "success": False,
            "message": "The selected image is empty."
        }), 400

    if len(photo_data) > PROFILE_MAX_PHOTO_SIZE:

        return jsonify({
            "success": False,
            "message": "Profile photo must be 5 MB or smaller."
        }), 413

    # Validate image file signatures.
    valid_signatures = {
        "jpg": (b"\xff\xd8\xff",),
        "jpeg": (b"\xff\xd8\xff",),
        "png": (b"\x89PNG\r\n\x1a\n",),
        "gif": (b"GIF87a", b"GIF89a"),
        "webp": (b"RIFF",)
    }

    signatures = valid_signatures.get(
        extension,
        ()
    )

    if not any(
        photo_data.startswith(signature)
        for signature in signatures
    ):

        return jsonify({
            "success": False,
            "message": "The uploaded file is not a valid image."
        }), 400

    if (
        extension == "webp"
        and photo_data[8:12] != b"WEBP"
    ):

        return jsonify({
            "success": False,
            "message": "Invalid WEBP image."
        }), 400

    profile = get_or_create_profile(user)

    old_filename = profile.photo_filename

    new_filename = (
        f"user_{user.id}_{uuid.uuid4().hex}.{extension}"
    )

    new_path = os.path.join(
        PROFILE_PHOTO_FOLDER,
        new_filename
    )

    try:

        # Save the new image permanently.
        with open(new_path, "wb") as image_file:

            image_file.write(photo_data)

        # Update the database.
        profile.photo_filename = new_filename

        db.session.commit()

        # Remove the old image after successful database update.
        if (
            old_filename
            and old_filename != new_filename
            and secure_filename(old_filename) == old_filename
        ):

            old_path = os.path.join(
                PROFILE_PHOTO_FOLDER,
                old_filename
            )

            if os.path.isfile(old_path):

                try:

                    os.remove(old_path)

                except OSError:

                    app.logger.warning(
                        "Could not delete previous profile photo: %s",
                        old_filename
                    )

        photo_url = url_for(
            "static",
            filename=(
                "uploads/profile_photos/"
                + new_filename
            )
        )

        return jsonify({
            "success": True,
            "message": "Profile photo uploaded successfully!",

            "photo_filename": new_filename,
            "filename": new_filename,
            "photo_url": photo_url,

            "profile": profile_to_dict(user, profile)

        }), 200

    except Exception:

        db.session.rollback()

        if os.path.isfile(new_path):

            try:
                os.remove(new_path)
            except OSError:
                pass

        app.logger.exception(
           "Profile photo upload failed."
        )

        return jsonify({
            "success": False,
            "message": (
                "Could not save your profile photo. Please try again."
            )
        }), 500


# =========================================================
# APPLICATION START
# =========================================================

if __name__ == "__main__":

    print("=" * 60)
    print("EDUVISION AI STARTING")
    print("=" * 60)

    print("AI Model:", GROQ_MODEL)
    print("Groq Available:", bool(groq_client))

    print(
        "Admin Email Configured:",
        bool(os.getenv("EDUVISION_ADMIN_EMAIL"))
    )

    print("Notifications: Enabled")
    print("Daily Reminders: Enabled")
    print("Activity Notifications: Enabled")

    print("=" * 60)

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )
