
/* ============================================================
   EDUVISION AI — MOCK INTERVIEW MODULE
   File: static/js/interview.js

   Features:
   - Screen navigation and mobile sidebar
   - MCQ practice, question navigation and timer
   - Answer explanations and performance analysis
   - Live interview with typed or spoken answers
   - Browser speech synthesis and speech recognition
   - Answer feedback and interview report
   - Local session history and report export
   - Optional Flask AI endpoint integration

   Existing HTML and CSS are preserved.
   ============================================================ */

"use strict";

document.addEventListener("DOMContentLoaded", () => {
    /* ========================================================
       1. HELPERS AND ELEMENT REFERENCES
       ======================================================== */

    const $ = (id) => document.getElementById(id);

    const STORAGE_KEY = "eduvision_mock_interview_sessions";
    const PROFILE_KEY = "eduvision_mock_interview_profile";

    const state = {
        screen: "homeScreen",

        mcq: {
            role: "Full Stack Developer",
            topic: "Mixed",
            difficulty: "Medium",
            count: 10,
            duration: 10,
            questions: [],
            answers: [],
            current: 0,
            secondsLeft: 600,
            startedAt: null,
            timer: null,
            finished: false
        },

        live: {
            role: "Full Stack Developer",
            type: "Technical",
            experience: "Fresher",
            count: 8,
            questions: [],
            current: 0,
            answers: [],
            startedAt: null,
            finished: false,
            busy: false
        },

        recognition: null,
        listening: false,
        confirmAction: null
    };

    const mcqQuestions = [
        {
            topic: "HTML",
            question: "What is the purpose of semantic HTML elements?",
            options: [
                "To add animations automatically",
                "To describe the meaning and structure of content",
                "To connect HTML directly to a database",
                "To replace all CSS styles"
            ],
            answer: 1,
            explanation:
                "Semantic elements such as header, nav, main and article describe the purpose of content. They improve accessibility and make page structure easier to understand.",
            example: "<main> contains the primary content of a page."
        },
        {
            topic: "HTML",
            question: "Which HTML element is used to create a hyperlink?",
            options: ["<link>", "<href>", "<a>", "<url>"],
            answer: 2,
            explanation:
                "The anchor element creates a hyperlink. Its href attribute specifies the destination.",
            example: '<a href="/dashboard">Open Dashboard</a>'
        },
        {
            topic: "CSS",
            question: "Which CSS property controls the space inside an element's border?",
            options: ["margin", "padding", "outline", "gap"],
            answer: 1,
            explanation:
                "Padding is the space between an element's content and its border. Margin creates space outside the border.",
            example: "padding: 20px;"
        },
        {
            topic: "CSS",
            question: "Which CSS layout system is especially useful for one-dimensional layouts?",
            options: ["Float only", "Flexbox", "HTML tables only", "Position: fixed"],
            answer: 1,
            explanation:
                "Flexbox is designed primarily for arranging items in a row or column and distributing available space.",
            example: "display: flex; gap: 16px;"
        },
        {
            topic: "JavaScript",
            question: "Which keyword declares a block-scoped variable that can be reassigned?",
            options: ["const", "let", "static", "define"],
            answer: 1,
            explanation:
                "let declares a block-scoped variable that can be reassigned. const is also block-scoped but cannot be reassigned.",
            example: "let score = 0; score = 10;"
        },
        {
            topic: "JavaScript",
            question: "What does Array.map() return?",
            options: [
                "Always the original array",
                "A new array containing transformed values",
                "A single number",
                "A database connection"
            ],
            answer: 1,
            explanation:
                "map() applies a callback to each array element and returns a new array of the callback results.",
            example: "[1, 2, 3].map(n => n * 2)"
        },
        {
            topic: "Python",
            question: "Which Python structure stores key-value pairs?",
            options: ["List", "Tuple", "Dictionary", "Set"],
            answer: 2,
            explanation:
                "A dictionary stores values associated with unique keys and is commonly used for structured data.",
            example: 'student = {"name": "Asha", "score": 90}'
        },
        {
            topic: "Python",
            question: "What is the purpose of a Python function?",
            options: [
                "To group reusable instructions",
                "To permanently disable errors",
                "To create HTML automatically in every case",
                "To replace variables"
            ],
            answer: 0,
            explanation:
                "Functions package reusable logic. They can accept arguments and return results.",
            example: "def add(a, b): return a + b"
        },
        {
            topic: "SQL",
            question: "Which SQL command retrieves records from a table?",
            options: ["INSERT", "UPDATE", "SELECT", "DELETE"],
            answer: 2,
            explanation:
                "SELECT retrieves data from one or more database tables.",
            example: "SELECT name FROM students;"
        },
        {
            topic: "SQL",
            question: "Which clause filters records based on a condition?",
            options: ["ORDER BY", "WHERE", "GROUP BY", "SELECT"],
            answer: 1,
            explanation:
                "WHERE restricts the rows returned or affected by a query.",
            example: "SELECT * FROM users WHERE id = 1;"
        },
        {
            topic: "React",
            question: "What is the purpose of a React component?",
            options: [
                "To represent a reusable part of the user interface",
                "To replace the operating system",
                "To store every value permanently",
                "To run SQL queries directly"
            ],
            answer: 0,
            explanation:
                "React components let developers divide an interface into reusable pieces.",
            example: "function Welcome() { return <h1>Hello</h1>; }"
        },
        {
            topic: "Flask",
            question: "What is Flask commonly used for?",
            options: [
                "Building Python web applications",
                "Designing computer hardware",
                "Editing video files only",
                "Replacing Python"
            ],
            answer: 0,
            explanation:
                "Flask is a lightweight Python web framework used to build web applications and HTTP APIs.",
            example: '@app.route("/hello")'
        },
        {
            topic: "Data Structures",
            question: "Which data structure follows LIFO order?",
            options: ["Queue", "Stack", "Linked list only", "Graph"],
            answer: 1,
            explanation:
                "A stack follows Last In, First Out. The most recently added item is removed first.",
            example: "A stack uses push() and pop() operations."
        },
        {
            topic: "DBMS",
            question: "What is the primary purpose of a primary key?",
            options: [
                "To uniquely identify each row",
                "To duplicate every record",
                "To style a database",
                "To encrypt every column automatically"
            ],
            answer: 0,
            explanation:
                "A primary key uniquely identifies a row and cannot contain duplicate or NULL values.",
            example: "student_id can be the primary key of a students table."
        },
        {
            topic: "OOP",
            question: "Which OOP concept allows one interface to have different implementations?",
            options: ["Encapsulation", "Polymorphism", "Compilation", "Normalization"],
            answer: 1,
            explanation:
                "Polymorphism allows a common interface to be implemented differently by different classes or objects.",
            example: "Different classes can implement the same speak() method."
        },
        {
            topic: "Java",
            question: "Which keyword is used to inherit a class in Java?",
            options: ["implements", "inherits", "extends", "instanceof"],
            answer: 2,
            explanation:
                "A Java class uses extends to inherit from another class. implements is used for interfaces.",
            example: "class Dog extends Animal {}"
        },
        {
            topic: "Mixed",
            question: "Which HTTP method is commonly used to retrieve a resource?",
            options: ["POST", "GET", "PATCH", "DELETE"],
            answer: 1,
            explanation:
                "GET is used to retrieve a resource. POST is commonly used to submit data or create resources.",
            example: "GET /api/students"
        },
        {
            topic: "Mixed",
            question: "Why is input validation important in a web application?",
            options: [
                "It guarantees that a website never needs testing",
                "It helps reject invalid or unexpected data",
                "It automatically improves every design",
                "It removes the need for authentication"
            ],
            answer: 1,
            explanation:
                "Validation checks whether submitted data meets expected rules. Server-side validation remains important even when client-side validation exists.",
            example: "Check required fields and validate email formats on the server."
        },
        {
            topic: "Mixed",
            question: "What is the purpose of version control such as Git?",
            options: [
                "To track changes to files and collaborate",
                "To host every website automatically",
                "To replace all programming languages",
                "To prevent all possible bugs"
            ],
            answer: 0,
            explanation:
                "Version control tracks project changes, supports branches and helps teams collaborate.",
            example: "git commit -m \"Add interview module\""
        },
        {
            topic: "Mixed",
            question: "What does an API allow software systems to do?",
            options: [
                "Communicate through defined interfaces",
                "Share passwords without restrictions",
                "Avoid all network requests",
                "Replace every database"
            ],
            answer: 0,
            explanation:
                "An API defines how software components exchange data or request functionality.",
            example: "A frontend can request JSON from a Flask API."
        }
    ];

    const liveQuestionBank = {
        Technical: [
            "Tell me about yourself and the technical skills you are developing.",
            "Explain a technical project you have built and the problem it solves.",
            "How would you debug a feature that suddenly stopped working?",
            "Explain the difference between a frontend and a backend.",
            "How do you approach learning a technology you have never used?",
            "Describe a difficult technical problem and how you solved it.",
            "How would you explain an API to a beginner?",
            "What steps would you take to test your code before releasing it?",
            "Explain how you would design a database for a student management system.",
            "What would you do if your application became unexpectedly slow?"
        ],
        HR: [
            "Tell me about yourself.",
            "Why are you interested in this role?",
            "What are your greatest strengths?",
            "Tell me about a challenge you faced and how you handled it.",
            "How do you respond to constructive feedback?",
            "Describe a time you worked with other people to achieve a goal.",
            "What is one skill you are currently trying to improve?",
            "Where would you like your career to be in the next few years?",
            "How do you prioritize several tasks with the same deadline?",
            "Why should we consider you for this opportunity?"
        ],
        Mixed: [
            "Tell me about yourself and your career goals.",
            "Describe a project you are proud of and your contribution to it.",
            "Explain a technical concept in simple terms.",
            "Tell me about a challenge you faced while learning something new.",
            "How would you approach debugging an application?",
            "How do you work with others when you disagree on a solution?",
            "What technology would you like to learn next, and why?",
            "Why are you a good fit for this role?",
            "How do you make sure your work is accurate?",
            "What questions would you ask an interviewer about this role?"
        ]
    };

    const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);

    const safeJSON = (value, fallback) => {
        try {
            const parsed = JSON.parse(value);
            return parsed ?? fallback;
        } catch {
            return fallback;
        }
    };

    function showToast(message, type = "info") {
        const container = $("toastContainer");
        if (!container) {
            console.log(`[${type}] ${message}`);
            return;
        }

        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;

        const iconName = {
            success: "fa-circle-check",
            error: "fa-circle-exclamation",
            warning: "fa-triangle-exclamation",
            info: "fa-circle-info"
        }[type] || "fa-circle-info";

        toast.innerHTML = `
            <i class="fa-solid ${iconName}"></i>
            <span>${escapeHTML(message)}</span>
        `;

        container.appendChild(toast);

        requestAnimationFrame(() => toast.classList.add("show"));

        window.setTimeout(() => {
            toast.classList.remove("show");
            window.setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    function setScreen(screenId) {
        const target = $(screenId);
        if (!target) {
            console.warn(`Mock Interview screen not found: ${screenId}`);
            return;
        }

        document.querySelectorAll(".screen").forEach((screen) => {
            screen.classList.toggle("active", screen.id === screenId);
        });

        state.screen = screenId;

        const sidebar = $("sidebar");
        if (sidebar) sidebar.classList.remove("open");

        document.body.classList.remove("sidebar-open");

        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function setText(id, value) {
        const element = $(id);
        if (element) element.textContent = value;
    }

    function setHTML(id, value) {
        const element = $(id);
        if (element) element.innerHTML = value;
    }

    function setHidden(id, hidden) {
        const element = $(id);
        if (element) element.hidden = hidden;
    }

    function setBar(id, percentage) {
        const element = $(id);
        if (element) {
            element.style.width = `${Math.max(0, Math.min(100, percentage))}%`;
        }
    }

    function updateRing(id, percentage) {
        const element = $(id);
        if (!element) return;

        const value = Math.max(0, Math.min(100, percentage));
        element.style.setProperty("--score", `${value}%`);
        element.style.background = `conic-gradient(
            #8b5cf6 ${value}%,
            rgba(148,163,184,.15) ${value}%
        )`;
    }

    function readSessions() {
        try {
            return safeJSON(localStorage.getItem(STORAGE_KEY), []);
        } catch {
            return [];
        }
    }

    function saveSession(session) {
        try {
            const sessions = readSessions();
            sessions.unshift({
                ...session,
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                date: new Date().toISOString()
            });

            localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 100)));
            renderRecentSessions();
            renderHistory();
        } catch (error) {
            console.warn("Could not save interview history:", error);
            showToast("Session finished, but browser storage was unavailable.", "warning");
        }
    }

    function getProfileName() {
        const name = document.querySelector(".profile-name");
        return name?.textContent?.trim() || "Student";
    }

    /* ========================================================
       2. OPTIONAL BACKEND REQUEST HELPER
       ======================================================== */

    async function requestAI(endpoint, payload, timeoutMs = 12000) {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify(payload),
                signal: controller.signal
            });

            if (!response.ok) {
                throw new Error(`AI endpoint returned HTTP ${response.status}`);
            }

            return await response.json();
        } finally {
            window.clearTimeout(timeout);
        }
    }

    /*
       Optional endpoints expected by this frontend:
       POST /api/mock-interview/questions
       POST /api/mock-interview/feedback

       The module still works with its built-in question bank if
       these routes are not yet implemented.
    */

    async function requestGeneratedQuestions(settings) {
        try {
            const data = await requestAI(
                "/api/mock-interview/questions",
                settings,
                10000
            );

            if (Array.isArray(data.questions) && data.questions.length) {
                return data.questions;
            }
        } catch (error) {
            console.info("Using local question bank:", error.message);
        }

        return null;
    }

    async function requestAnswerFeedback(payload) {
        try {
            const data = await requestAI(
                "/api/mock-interview/feedback",
                payload,
                12000
            );

            if (data && (
                data.feedback ||
                data.communication !== undefined ||
                data.relevance !== undefined ||
                data.technical !== undefined
            )) {
                return data;
            }
        } catch (error) {
            console.info("Using local answer feedback:", error.message);
        }

        return null;
    }

    /* ========================================================
       3. NAVIGATION AND HOME SCREEN
       ======================================================== */

    $("openMcqSetup")?.addEventListener("click", () => {
        setScreen("mcqSetupScreen");
    });

    $("openLiveSetup")?.addEventListener("click", () => {
        setScreen("liveSetupScreen");
    });

    document.querySelectorAll("[data-screen]").forEach((button) => {
        button.addEventListener("click", () => {
            const destination = button.dataset.screen;
            if (destination) setScreen(destination);
        });
    });

    $("menuToggle")?.addEventListener("click", () => {
        const sidebar = $("sidebar");
        if (!sidebar) return;

        sidebar.classList.toggle("open");
        document.body.classList.toggle(
            "sidebar-open",
            sidebar.classList.contains("open")
        );
    });

    document.querySelectorAll(".sidebar .nav-item").forEach((item) => {
        item.addEventListener("click", (event) => {
            const href = item.getAttribute("href") || "";

            // Preserve regular Flask navigation links.
            if (href && !href.startsWith("#")) return;

            event.preventDefault();
            document.querySelectorAll(".sidebar .nav-item")
                .forEach((nav) => nav.classList.remove("active"));

            item.classList.add("active");
            setScreen("homeScreen");
        });
    });

    $("notificationButton")?.addEventListener("click", () => {
        window.location.href = "/notification";
    });

    $("viewAllSessions")?.addEventListener("click", () => {
        renderHistory();
        setScreen("historyScreen");
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            const modal = $("confirmModal");
            if (modal && !modal.hidden) {
                closeConfirm();
                return;
            }

            $("sidebar")?.classList.remove("open");
            document.body.classList.remove("sidebar-open");
        }
    });

    /* ========================================================
       4. MCQ PRACTICE SETUP
       ======================================================== */

    document.querySelectorAll(
        '#difficultyChoices input[name="difficulty"]'
    ).forEach((radio) => {
        radio.addEventListener("change", () => {
            document.querySelectorAll(".choice-option").forEach((option) => {
                option.classList.toggle(
                    "selected",
                    Boolean(option.querySelector("input")?.checked)
                );
            });
        });
    });

    $("mcqSetupForm")?.addEventListener("submit", async (event) => {
        event.preventDefault();

        const role = $("mcqRole")?.value || "Full Stack Developer";
        const topic = $("mcqTopic")?.value || "Mixed";
        const difficulty = document.querySelector(
            '#difficultyChoices input[name="difficulty"]:checked'
        )?.value || "Medium";

        const count = Number($("mcqQuestionCount")?.value || 10);
        const duration = Number($("mcqTimeLimit")?.value || 10);

        if (![5, 10, 15, 20].includes(count)) {
            showToast("Please select a valid question count.", "error");
            return;
        }

        state.mcq.role = role;
        state.mcq.topic = topic;
        state.mcq.difficulty = difficulty;
        state.mcq.count = count;
        state.mcq.duration = duration;
        state.mcq.secondsLeft = duration * 60;
        state.mcq.current = 0;
        state.mcq.finished = false;
        state.mcq.startedAt = Date.now();

        const submitButton = event.submitter;
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.dataset.originalText = submitButton.innerHTML;
            submitButton.innerHTML =
                '<i class="fa-solid fa-spinner fa-spin"></i> Preparing questions...';
        }

        try {
            const generated = await requestGeneratedQuestions({
                role,
                topic,
                difficulty,
                count
            });

            state.mcq.questions = normalizeMCQQuestions(
                generated || createLocalQuestionSet(topic, count, difficulty)
            );

            if (!state.mcq.questions.length) {
                throw new Error("No questions were available.");
            }

            state.mcq.answers = new Array(state.mcq.questions.length).fill(null);

            setText("activeMcqRole", role);
            setText("activeMcqTopic", topic === "Mixed" ? "Mixed technologies" : topic);
            setText(
                "activeMcqDifficulty",
                difficulty === "Easy" ? "Beginner" :
                difficulty === "Hard" ? "Advanced" : "Intermediate"
            );

            setScreen("mcqScreen");
            renderMCQQuestion();
            renderQuestionGrid();
            updateMCQScore();
            startMCQTimer();

            showToast("Your practice session is ready!", "success");
        } catch (error) {
            console.error(error);
            showToast("Unable to start practice. Please try again.", "error");
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML =
                    submitButton.dataset.originalText ||
                    'Begin Practice <i class="fa-solid fa-arrow-right"></i>';
            }
        }
    });

    function normalizeMCQQuestions(questions) {
        if (!Array.isArray(questions)) return [];

        return questions.map((question, index) => {
            const options = Array.isArray(question.options)
                ? question.options
                : Array.isArray(question.choices)
                    ? question.choices
                    : [];

            let answer = question.answer ?? question.correctAnswer ?? question.correct_index;

            if (typeof answer === "string" && !/^\d+$/.test(answer)) {
                answer = options.findIndex(
                    (option) => String(option).trim() === answer.trim()
                );
            }

            answer = Number(answer);

            return {
                topic: question.topic || question.category || state.mcq.topic,
                question: String(question.question || question.text || `Question ${index + 1}`),
                options: options.map((option) => String(option)),
                answer: Number.isInteger(answer) ? answer : -1,
                explanation: String(
                    question.explanation || question.rationale || "Review this concept and practise a similar question."
                ),
                example: String(question.example || "")
            };
        }).filter((question) =>
            question.question &&
            question.options.length >= 2 &&
            question.answer >= 0 &&
            question.answer < question.options.length
        );
    }

    function createLocalQuestionSet(topic, count, difficulty) {
        let pool = mcqQuestions.filter((question) =>
            topic === "Mixed" ||
            question.topic === topic ||
            (topic === "Mixed technologies" && question.topic === "Mixed")
        );

        if (!pool.length) pool = mcqQuestions;

        // Adjust wording slightly for the selected difficulty.
        const shuffled = [...pool].sort(() => Math.random() - 0.5);

        const result = [];
        while (result.length < count) {
            result.push(...shuffled.map((question) => ({ ...question })));
        }

        return result.slice(0, count).map((question) => ({
            ...question,
            difficulty
        }));
    }

    /* ========================================================
       5. MCQ QUESTION RENDERING
       ======================================================== */

    function renderMCQQuestion() {
        const mcq = state.mcq;
        const question = mcq.questions[mcq.current];

        if (!question) return;

        const total = mcq.questions.length;
        const selectedAnswer = mcq.answers[mcq.current];

        setText("questionCounter", `Question ${mcq.current + 1} of ${total}`);
        setText("questionText", question.question);
        setText("activeMcqRole", mcq.role);
        setText("activeMcqTopic", question.topic || mcq.topic);

        setBar("mcqProgress", ((mcq.current + 1) / total) * 100);

        const options = $("answerOptions");
        if (options) {
            options.innerHTML = "";

            question.options.forEach((option, index) => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "answer-option";
                button.dataset.index = String(index);

                const letter = String.fromCharCode(65 + index);
                button.innerHTML = `
                    <span class="option-letter">${letter}</span>
                    <span class="option-text">${escapeHTML(option)}</span>
                    <span class="option-indicator">
                        <i class="fa-solid fa-check"></i>
                    </span>
                `;

                if (selectedAnswer !== null && selectedAnswer === index) {
                    button.classList.add("selected");
                }

                if (selectedAnswer !== null && question.answer >= 0) {
                    button.disabled = true;

                    if (index === question.answer) {
                        button.classList.add("correct");
                    } else if (index === selectedAnswer) {
                        button.classList.add("incorrect");
                    }
                }

                button.addEventListener("click", () => selectMCQAnswer(index));
                options.appendChild(button);
            });
        }

        renderMCQFeedback();

        const previous = $("previousQuestion");
        if (previous) previous.disabled = mcq.current === 0;

        const lastQuestion = mcq.current === total - 1;
        setHidden("nextQuestion", lastQuestion);
        setHidden("finishMcq", !lastQuestion);

        renderQuestionGrid();
        updateMCQScore();
    }

    function selectMCQAnswer(index) {
        const mcq = state.mcq;

        if (mcq.finished || mcq.answers[mcq.current] !== null) return;

        mcq.answers[mcq.current] = index;

        renderMCQQuestion();

        const question = mcq.questions[mcq.current];
        showToast(
            index === question.answer ? "Correct answer!" : "Answer recorded. Review the explanation.",
            index === question.answer ? "success" : "info"
        );
    }

    function renderMCQFeedback() {
        const mcq = state.mcq;
        const question = mcq.questions[mcq.current];
        const selected = mcq.answers[mcq.current];
        const feedback = $("answerFeedback");

        if (!feedback || !question || selected === null) {
            if (feedback) feedback.hidden = true;
            return;
        }

        feedback.hidden = false;

        const correct = selected === question.answer;

        setText(
            "answerFeedbackTitle",
            correct ? "Correct! Well done." : "Not quite. Here's why."
        );

        const title = $("answerFeedbackTitle");
        if (title) {
            title.classList.toggle("correct", correct);
            title.classList.toggle("incorrect", !correct);
        }

        setText("answerExplanation", question.explanation || "Review the correct concept.");

        const example = $("answerExample");
        if (example) {
            example.hidden = !question.example;
            example.textContent = question.example || "";
        }
    }

    function renderQuestionGrid() {
        const grid = $("questionNumberGrid");
        if (!grid) return;

        grid.innerHTML = "";

        state.mcq.questions.forEach((question, index) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "question-number";
            button.textContent = String(index + 1);

            if (index === state.mcq.current) button.classList.add("current");
            if (state.mcq.answers[index] !== null) button.classList.add("answered");

            button.setAttribute("aria-label", `Go to question ${index + 1}`);

            button.addEventListener("click", () => {
                if (state.mcq.finished) return;
                state.mcq.current = index;
                renderMCQQuestion();
            });

            grid.appendChild(button);
        });
    }

    function updateMCQScore() {
        const mcq = state.mcq;
        const total = mcq.questions.length || mcq.count;

        let correct = 0;
        let wrong = 0;
        let skipped = 0;

        mcq.answers.forEach((answer, index) => {
            if (answer === null) {
                skipped++;
            } else if (answer === mcq.questions[index]?.answer) {
                correct++;
            } else {
                wrong++;
            }
        });

        const percent = total ? Math.round((correct / total) * 100) : 0;

        setText("mcqScorePercent", `${percent}%`);
        setText("mcqScore", `${correct} / ${total}`);
        setText("correctCount", String(correct));
        setText("wrongCount", String(wrong));
        setText("skippedCount", String(skipped));

        updateRing("mcqScoreRing", percent);
    }

    $("previousQuestion")?.addEventListener("click", () => {
        if (state.mcq.current > 0) {
            state.mcq.current--;
            renderMCQQuestion();
        }
    });

    $("nextQuestion")?.addEventListener("click", () => {
        if (state.mcq.current < state.mcq.questions.length - 1) {
            state.mcq.current++;
            renderMCQQuestion();
        }
    });

    /* ========================================================
       6. MCQ TIMER AND FINISH
       ======================================================== */

    function startMCQTimer() {
        stopMCQTimer();

        updateMCQTimerDisplay();

        state.mcq.timer = window.setInterval(() => {
            if (state.screen !== "mcqScreen" || state.mcq.finished) return;

            state.mcq.secondsLeft--;

            updateMCQTimerDisplay();

            if (state.mcq.secondsLeft <= 0) {
                stopMCQTimer();
                finishMCQ(true);
            }
        }, 1000);
    }

    function stopMCQTimer() {
        if (state.mcq.timer !== null) {
            window.clearInterval(state.mcq.timer);
            state.mcq.timer = null;
        }
    }

    function updateMCQTimerDisplay() {
        const seconds = Math.max(0, state.mcq.secondsLeft);
        const minutes = Math.floor(seconds / 60);
        const remaining = seconds % 60;

        setText(
            "mcqTimer",
            `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`
        );

        const timer = $("mcqTimer");
        if (timer) {
            timer.classList.toggle("timer-warning", seconds <= 60);
        }
    }

    $("exitMcq")?.addEventListener("click", () => {
        if (!state.mcq.questions.length || state.mcq.finished) {
            stopMCQTimer();
            setScreen("homeScreen");
            return;
        }

        openConfirm(
            "Exit practice?",
            "Your current MCQ session will end and its results will be saved.",
            () => finishMCQ(false)
        );
    });

    $("finishMcq")?.addEventListener("click", () => {
        openConfirm(
            "Finish practice?",
            "Your answers will be scored and your performance summary will be shown.",
            () => finishMCQ(false)
        );
    });

    function finishMCQ(timeExpired = false) {
        if (state.mcq.finished) return;

        state.mcq.finished = true;
        stopMCQTimer();

        const mcq = state.mcq;
        const total = mcq.questions.length;

        let correct = 0;
        let wrong = 0;
        let attempted = 0;

        mcq.answers.forEach((answer, index) => {
            if (answer !== null) {
                attempted++;
                if (answer === mcq.questions[index].answer) correct++;
                else wrong++;
            }
        });

        const percent = total ? Math.round((correct / total) * 100) : 0;
        const elapsed = Math.max(
            0,
            Math.floor((Date.now() - (mcq.startedAt || Date.now())) / 1000)
        );

        setText("mcqResultTitle", percent >= 80 ? "Excellent Work!" :
            percent >= 50 ? "Good Progress!" : "Keep Practising!");

        setText("finalMcqPercent", `${percent}%`);
        setText("finalCorrect", `${correct} / ${total}`);
        setText("finalAttempted", String(attempted));

        setText("mcqResultRole", mcq.role);
        setText("mcqResultTopic", mcq.topic);
        setText("mcqResultDifficulty",
            mcq.difficulty === "Easy" ? "Beginner" :
            mcq.difficulty === "Hard" ? "Advanced" : "Intermediate"
        );

        const usedMinutes = Math.floor(elapsed / 60);
        const usedSeconds = elapsed % 60;
        setText(
            "mcqResultTime",
            `${usedMinutes}:${String(usedSeconds).padStart(2, "0")}${timeExpired ? " (time up)" : ""}`
        );

        updateRing("finalMcqRing", percent);

        const topicStats = {};
        mcq.questions.forEach((question, index) => {
            const topic = question.topic || mcq.topic;
            if (!topicStats[topic]) {
                topicStats[topic] = { correct: 0, total: 0 };
            }

            topicStats[topic].total++;
            if (mcq.answers[index] === question.answer) {
                topicStats[topic].correct++;
            }
        });

        const sortedTopics = Object.entries(topicStats).map(([topic, stats]) => ({
            topic,
            percent: Math.round((stats.correct / stats.total) * 100),
            ...stats
        })).sort((a, b) => b.percent - a.percent);

        setHTML(
            "mcqStrengths",
            sortedTopics.some((item) => item.percent >= 70)
                ? sortedTopics.filter((item) => item.percent >= 70)
                    .map((item) => `
                        <p><i class="fa-solid fa-check-circle"></i>
                        <strong>${escapeHTML(item.topic)}</strong> — ${item.percent}% correct</p>
                    `).join("")
                : "<p>Keep practising. Every completed question helps you improve.</p>"
        );

        setHTML(
            "mcqImprovements",
            sortedTopics.filter((item) => item.percent < 70)
                .map((item) => `
                    <p><i class="fa-solid fa-bullseye"></i>
                    Review <strong>${escapeHTML(item.topic)}</strong> (${item.percent}%).</p>
                `).join("") || "<p>Great work! Continue practising to maintain your performance.</p>"
        );

        saveSession({
            type: "MCQ Practice",
            role: mcq.role,
            topic: mcq.topic,
            difficulty: mcq.difficulty,
            score: percent,
            correct,
            total,
            attempted,
            durationSeconds: elapsed,
            questions: mcq.questions.map((question, index) => ({
                question: question.question,
                topic: question.topic,
                options: question.options,
                answer: question.answer,
                selected: mcq.answers[index],
                explanation: question.explanation
            }))
        });

        setScreen("mcqResultsScreen");
        showToast(timeExpired ? "Time is up. Your results are ready." : "Practice completed!", "success");
    }

    $("retryMcq")?.addEventListener("click", () => {
        setScreen("mcqSetupScreen");
    });

    $("reviewMcqAnswers")?.addEventListener("click", () => {
        if (!state.mcq.questions.length) {
            showToast("No answers are available to review.", "warning");
            return;
        }

        const review = state.mcq.questions.map((question, index) => {
            const selected = state.mcq.answers[index];
            const chosen = selected === null
                ? "Not answered"
                : question.options[selected];

            return `
                <div class="review-question">
                    <h4>${index + 1}. ${escapeHTML(question.question)}</h4>
                    <p><strong>Your answer:</strong> ${escapeHTML(chosen)}</p>
                    <p><strong>Correct answer:</strong> ${escapeHTML(question.options[question.answer])}</p>
                    <p>${escapeHTML(question.explanation)}</p>
                </div>
            `;
        }).join("");

        openReviewModal(review);
    });

    $("startLiveFromMcq")?.addEventListener("click", () => {
        setScreen("liveSetupScreen");
    });

    /* ========================================================
       7. CONFIRMATION AND REVIEW MODALS
       ======================================================== */

    function openConfirm(title, message, action) {
        setText("confirmTitle", title);
        setText("confirmMessage", message);
        state.confirmAction = action;

        const modal = $("confirmModal");
        if (modal) modal.hidden = false;
    }

    function closeConfirm() {
        const modal = $("confirmModal");
        if (modal) modal.hidden = true;
        state.confirmAction = null;
    }

    $("cancelConfirm")?.addEventListener("click", closeConfirm);

    $("acceptConfirm")?.addEventListener("click", () => {
        const action = state.confirmAction;
        closeConfirm();
        if (typeof action === "function") action();
    });

    $("confirmModal")?.addEventListener("click", (event) => {
        if (event.target === $("confirmModal")) closeConfirm();
    });

    function openReviewModal(content) {
        const modal = $("confirmModal");
        if (!modal) {
            showToast("Answer review is ready in the console.", "info");
            console.table(state.mcq.questions.map((q, i) => ({
                question: q.question,
                yourAnswer: q.options[state.mcq.answers[i]] || "Not answered",
                correctAnswer: q.options[q.answer]
            })));
            return;
        }

        const card = modal.querySelector(".modal-card");
        if (!card) return;

        const original = card.innerHTML;

        card.innerHTML = `
            <div class="modal-icon"><i class="fa-solid fa-book-open"></i></div>
            <h3>Review your answers</h3>
            <div class="review-list">${content}</div>
            <div class="modal-actions">
                <button class="primary-button" id="closeReview">Close review</button>
            </div>
        `;

        modal.hidden = false;

        $("closeReview")?.addEventListener("click", () => {
            modal.hidden = true;
            card.innerHTML = original;
            bindConfirmationButtons();
        });
    }

    function bindConfirmationButtons() {
        $("cancelConfirm")?.addEventListener("click", closeConfirm);
        $("acceptConfirm")?.addEventListener("click", () => {
            const action = state.confirmAction;
            closeConfirm();
            if (typeof action === "function") action();
        });
    }

    /* ========================================================
       8. LIVE INTERVIEW SETUP
       ======================================================== */

    $("liveSetupForm")?.addEventListener("submit", async (event) => {
        event.preventDefault();

        state.live.role = $("liveRole")?.value || "Full Stack Developer";
        state.live.type = $("liveInterviewType")?.value || "Technical";
        state.live.experience = $("liveExperience")?.value || "Fresher";
        state.live.count = Number($("liveQuestionCount")?.value || 8);
        state.live.current = 0;
        state.live.answers = [];
        state.live.finished = false;
        state.live.startedAt = Date.now();
        state.live.busy = false;

        const submitButton = event.submitter;
        const oldText = submitButton?.innerHTML;

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.innerHTML =
                '<i class="fa-solid fa-spinner fa-spin"></i> Preparing interview...';
        }

        try {
            let generated = null;

            try {
                generated = await requestAI(
                    "/api/mock-interview/questions",
                    {
                        role: state.live.role,
                        interviewType: state.live.type,
                        experience: state.live.experience,
                        count: state.live.count
                    },
                    10000
                );
            } catch (error) {
                console.info("Using local interview questions:", error.message);
            }

            if (Array.isArray(generated?.questions) && generated.questions.length) {
                state.live.questions = generated.questions
                    .map((item) => typeof item === "string" ? item : item.question)
                    .filter(Boolean)
                    .slice(0, state.live.count);
            } else {
                state.live.questions = createLiveQuestions(
                    state.live.type,
                    state.live.count
                );
            }

            if (!state.live.questions.length) {
                throw new Error("No interview questions available.");
            }

            setText("liveActiveRole", state.live.role);
            setText("liveActiveType", state.live.type);

            setHTML("conversationMessages", "");
            setHTML("liveFeedbackText", "");
            setHidden("liveFeedbackText", true);
            setHidden("feedbackPlaceholder", false);

            ["communicationScore", "relevanceScore", "technicalScore"].forEach((id) => {
                setText(id, "--");
            });

            ["communicationBar", "relevanceBar", "technicalBar"].forEach((id) => {
                setBar(id, 0);
            });

            state.live.answers = new Array(state.live.questions.length).fill(null);

            setScreen("liveScreen");
            renderLiveProgress();
            addMessage(
                "assistant",
                `Welcome! I'm your EduVision AI interviewer. We'll practise for the ${state.live.role} role. Take your time, and answer as naturally as you can. Let's begin.`
            );

            askLiveQuestion();

            const speechEnabled = $("enableSpeech")?.checked ?? true;
            if (speechEnabled) {
                window.setTimeout(() => {
                    speakCurrentQuestion();
                }, 450);
            }

            updateSpeechSupport();
        } catch (error) {
            console.error(error);
            showToast("Unable to start the interview. Please try again.", "error");
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = oldText ||
                    'Enter Interview Room <i class="fa-solid fa-arrow-right"></i>';
            }
        }
    });

    function createLiveQuestions(type, count) {
        const bank = liveQuestionBank[type] || liveQuestionBank.Mixed;
        const questions = [...bank].sort(() => Math.random() - 0.5);

        while (questions.length < count) {
            questions.push(...bank);
        }

        return questions.slice(0, count);
    }

    /* ========================================================
       9. LIVE INTERVIEW CONVERSATION
       ======================================================== */

    function addMessage(sender, text, extraClass = "") {
        const messages = $("conversationMessages");
        if (!messages) return;

        const article = document.createElement("div");
        article.className = `message message-${sender} ${extraClass}`.trim();

        const avatar = document.createElement("div");
        avatar.className = "message-avatar";

        if (sender === "assistant") {
            avatar.innerHTML = '<i class="fa-solid fa-robot"></i>';
        } else {
            avatar.innerHTML = '<i class="fa-solid fa-user"></i>';
        }

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";

        const paragraph = document.createElement("p");
        paragraph.textContent = text;

        const time = document.createElement("small");
        time.className = "message-time";
        time.textContent = new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

        bubble.append(paragraph, time);
        article.append(avatar, bubble);
        messages.appendChild(article);

        messages.scrollTop = messages.scrollHeight;

        return article;
    }

    function showTyping(show) {
        setHidden("typingIndicator", !show);
    }

    function askLiveQuestion() {
        const live = state.live;

        if (live.finished) return;

        if (live.current >= live.questions.length) {
            finishLiveInterview();
            return;
        }

        const question = live.questions[live.current];

        setText(
            "liveQuestionCounter",
            `Question ${live.current + 1} of ${live.questions.length}`
        );

        addMessage("assistant", `Question ${live.current + 1}: ${question}`);
        renderLiveProgress();
    }

    function renderLiveProgress() {
        const total = state.live.questions.length || state.live.count;
        const current = Math.min(state.live.current + 1, total);
        const percent = total ? Math.round((current / total) * 100) : 0;

        setText("liveProgressCount", `${current} / ${total}`);
        setText("liveProgressPercent", `${percent}%`);
        setBar("liveProgressBar", percent);
        setText("liveQuestionCounter", `Question ${current} of ${total}`);
    }

    $("repeatQuestion")?.addEventListener("click", speakCurrentQuestion);

    function speakText(text) {
        if (!("speechSynthesis" in window)) {
            setText("speechStatus", "Spoken questions are not supported by this browser.");
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-IN";
        utterance.rate = 0.94;
        utterance.pitch = 1.03;

        utterance.onstart = () => {
            const status = $("speechStatus");
            if (status) status.textContent = "AI interviewer is speaking...";
        };

        utterance.onend = () => {
            const status = $("speechStatus");
            if (status) status.textContent = "Your turn. Type your answer or use the microphone.";
        };

        utterance.onerror = () => {
            const status = $("speechStatus");
            if (status) status.textContent = "You can type your answer instead.";
        };

        window.speechSynthesis.speak(utterance);
    }

    function speakCurrentQuestion() {
        if (state.screen !== "liveScreen") return;

        const speechEnabled = $("enableSpeech")?.checked ?? true;
        if (!speechEnabled) {
            showToast("Spoken questions are disabled in your settings.", "info");
            return;
        }

        const question = state.live.questions[state.live.current];
        if (question) speakText(question);
    }

    /* ========================================================
       10. SPEECH RECOGNITION
       ======================================================== */

    function initSpeechRecognition() {
        const SpeechRecognition =
            window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            state.recognition = null;
            updateSpeechSupport();
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            state.listening = true;

            const button = $("micButton");
            if (button) {
                button.classList.add("recording");
                button.innerHTML = '<i class="fa-solid fa-stop"></i>';
                button.setAttribute("aria-label", "Stop voice recording");
            }

            const status = $("speechStatus");
            if (status) status.textContent = "Listening... Speak clearly.";

            updateSpeechSupport();
        };

        recognition.onresult = (event) => {
            let transcript = "";

            for (let i = 0; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }

            const input = $("liveAnswerInput");
            if (input) input.value = transcript.trim();
        };

        recognition.onerror = (event) => {
            const message = event.error === "not-allowed"
                ? "Microphone permission was denied. Please type your answer."
                : event.error === "no-speech"
                    ? "No speech detected. Try again or type your answer."
                    : "Voice input encountered an issue. You can type your answer.";

            const status = $("speechStatus");
            if (status) status.textContent = message;

            showToast(message, event.error === "not-allowed" ? "warning" : "info");
        };

        recognition.onend = () => {
            state.listening = false;
            resetMicButton();
            updateSpeechSupport();
        };

        state.recognition = recognition;
        updateSpeechSupport();
    }

    function resetMicButton() {
        const button = $("micButton");
        if (!button) return;

        button.classList.remove("recording");
        button.innerHTML = '<i class="fa-solid fa-microphone"></i>';
        button.setAttribute("aria-label", "Start voice answer");
    }

    function updateSpeechSupport() {
        const label = $("speechSupportLabel");
        if (!label) return;

        label.textContent = state.recognition
            ? "Voice input available"
            : "Voice input unsupported — type your answer";

        label.classList.toggle("speech-supported", Boolean(state.recognition));
    }

    $("micButton")?.addEventListener("click", () => {
        if (!state.recognition) {
            showToast(
                "Voice input is not available in this browser. Please type your answer.",
                "warning"
            );
            return;
        }

        if (state.listening) {
            state.recognition.stop();
            return;
        }

        try {
            state.recognition.start();
        } catch (error) {
            console.warn("Speech recognition could not start:", error);
            showToast("Voice input could not start. Please try again.", "warning");
        }
    });

    /* ========================================================
       11. ANSWER SUBMISSION AND FEEDBACK
       ======================================================== */

    $("liveAnswerForm")?.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (state.live.finished || state.live.busy) return;

        const input = $("liveAnswerInput");
        const answer = input?.value.trim() || "";

        if (!answer) {
            showToast("Please type or record an answer first.", "warning");
            input?.focus();
            return;
        }

        if (state.listening && state.recognition) {
            state.recognition.stop();
        }

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        state.live.busy = true;

        const currentQuestion = state.live.questions[state.live.current];

        state.live.answers[state.live.current] = {
            question: currentQuestion,
            answer,
            feedback: null
        };

        addMessage("user", answer);
        if (input) input.value = "";

        showTyping(true);

        const sendButton = $("sendAnswerButton");
        if (sendButton) sendButton.disabled = true;

        try {
            const feedback = await requestAnswerFeedback({
                role: state.live.role,
                interviewType: state.live.type,
                experience: state.live.experience,
                question: currentQuestion,
                answer,
                questionNumber: state.live.current + 1,
                totalQuestions: state.live.questions.length
            });

            const evaluation = feedback || evaluateAnswerLocally(answer, currentQuestion);
            state.live.answers[state.live.current].feedback = evaluation;

            renderAnswerFeedback(evaluation);
            addMessage("assistant", evaluation.feedback || evaluation.message ||
                "Thank you for your answer. Let's continue.");

            state.live.current++;

            if (state.live.current >= state.live.questions.length) {
                showTyping(false);
                window.setTimeout(() => finishLiveInterview(), 500);
                return;
            }

            showTyping(false);
            askLiveQuestion();

            const speechEnabled = $("enableSpeech")?.checked ?? true;
            if (speechEnabled) {
                window.setTimeout(() => speakCurrentQuestion(), 250);
            }
        } catch (error) {
            console.error("Answer evaluation error:", error);

            const evaluation = evaluateAnswerLocally(answer, currentQuestion);
            state.live.answers[state.live.current].feedback = evaluation;

            renderAnswerFeedback(evaluation);
            showTyping(false);

            state.live.current++;

            if (state.live.current >= state.live.questions.length) {
                finishLiveInterview();
            } else {
                askLiveQuestion();
            }
        } finally {
            state.live.busy = false;
            showTyping(false);
            if (sendButton) sendButton.disabled = false;
        }
    });

    function evaluateAnswerLocally(answer, question) {
        const cleaned = answer.trim();
        const words = cleaned.split(/\s+/).filter(Boolean);
        const length = words.length;

        const communication = Math.min(
            95,
            Math.max(20, Math.round(35 + Math.min(length, 100) * 0.6))
        );

        const relevance = Math.min(
            90,
            Math.max(25, Math.round(40 + Math.min(length, 80) * 0.6))
        );

        const technical = Math.min(
            88,
            Math.max(25, Math.round(30 + Math.min(length, 100) * 0.55))
        );

        let feedback;

        if (length < 8) {
            feedback = "Try expanding your answer with a clear explanation and a specific example. Explain what you did, why you chose that approach and what the result was.";
        } else if (length < 25) {
            feedback = "Good start. To strengthen your answer, add more detail, explain your reasoning and include an example from a project, course or experience.";
        } else {
            feedback = "You have provided a useful amount of detail. Make your answer even stronger by organizing it into clear points and highlighting the result or lesson learned.";
        }

        if (/tell me about yourself/i.test(question)) {
            feedback += " For an introduction, briefly cover your background, relevant skills, one project and your career goal.";
        } else if (/project/i.test(question)) {
            feedback += " For a project answer, explain the problem, your role, the technology used, challenges and the outcome.";
        } else if (/challenge|difficult problem/i.test(question)) {
            feedback += " Consider using the STAR structure: Situation, Task, Action and Result.";
        }

        return {
            communication,
            relevance,
            technical,
            feedback,
            strengths: length >= 20
                ? ["You provided a developed response."]
                : ["You made an attempt and can build on it."],
            improvements: length < 20
                ? ["Add detail and an example."]
                : ["Make the structure and outcome more specific."]
        };
    }

    function renderAnswerFeedback(evaluation) {
        const communication = clampScore(evaluation.communication ?? evaluation.communicationScore ?? 65);
        const relevance = clampScore(evaluation.relevance ?? evaluation.relevanceScore ?? 65);
        const technical = clampScore(evaluation.technical ?? evaluation.technicalScore ?? 65);

        setText("communicationScore", `${communication}%`);
        setText("relevanceScore", `${relevance}%`);
        setText("technicalScore", `${technical}%`);

        setBar("communicationBar", communication);
        setBar("relevanceBar", relevance);
        setBar("technicalBar", technical);

        setHidden("feedbackPlaceholder", true);
        setHidden("liveFeedbackText", false);

        const feedbackText = $("liveFeedbackText");
        if (feedbackText) {
            const strengths = Array.isArray(evaluation.strengths)
                ? evaluation.strengths
                : [];
            const improvements = Array.isArray(evaluation.improvements)
                ? evaluation.improvements
                : [];

            feedbackText.innerHTML = `
                <p>${escapeHTML(evaluation.feedback || evaluation.message || "Answer recorded.")}</p>
                ${strengths.length ? `
                    <strong>Strengths</strong>
                    <ul>${strengths.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
                ` : ""}
                ${improvements.length ? `
                    <strong>Improve next time</strong>
                    <ul>${improvements.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
                ` : ""}
            `;
        }
    }

    function clampScore(value) {
        const number = Number(value);
        return Number.isFinite(number)
            ? Math.max(0, Math.min(100, Math.round(number)))
            : 0;
    }

    /* ========================================================
       12. FINISH LIVE INTERVIEW AND RESULTS
       ======================================================== */

    $("endLiveInterview")?.addEventListener("click", () => {
        openConfirm(
            "Finish interview?",
            "End your interview now and generate a summary of the answers you have submitted.",
            () => finishLiveInterview()
        );
    });

    $("exitLive")?.addEventListener("click", () => {
        openConfirm(
            "Leave interview?",
            "Your current answers will be used to create a partial report.",
            () => finishLiveInterview()
        );
    });

    function finishLiveInterview() {
        if (state.live.finished) return;

        state.live.finished = true;
        state.live.busy = false;

        if (state.recognition && state.listening) {
            try {
                state.recognition.stop();
            } catch (_) {}
        }

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }

        showTyping(false);

        const live = state.live;
        const answers = live.answers.filter(Boolean);
        const count = answers.length;

        const scores = answers.map((item) => {
            const feedback = item.feedback || {};
            return (
                clampScore(feedback.communication ?? feedback.communicationScore ?? 0) +
                clampScore(feedback.relevance ?? feedback.relevanceScore ?? 0) +
                clampScore(feedback.technical ?? feedback.technicalScore ?? 0)
            ) / 3;
        });

        const score = scores.length
            ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
            : 0;

        const elapsed = Math.max(
            0,
            Math.floor((Date.now() - (live.startedAt || Date.now())) / 1000)
        );

        setText("liveFinalPercent", `${score}%`);
        setText("liveFinalAnswered", String(count));
        setText("liveFinalQuestions", String(live.current));
        setText("liveResultRole", live.role);
        setText("liveResultType", live.type);
        setText("liveResultExperience", live.experience);
        setText("liveResultAnswers", String(count));

        updateRing("liveFinalRing", score);

        const strongAnswers = answers.filter((item) => {
            const feedback = item.feedback || {};
            const avg = (
                clampScore(feedback.communication ?? 0) +
                clampScore(feedback.relevance ?? 0) +
                clampScore(feedback.technical ?? 0)
            ) / 3;
            return avg >= 70;
        });

        setHTML(
            "liveStrengths",
            strongAnswers.length
                ? `<p>You demonstrated stronger performance in ${strongAnswers.length} answer(s). Review the feedback report to identify what worked well.</p>`
                : "<p>You completed the first step by practising. Keep developing your answers with examples and clear explanations.</p>"
        );

        setHTML(
            "liveImprovements",
            count < live.questions.length
                ? `<p>You answered ${count} of ${live.questions.length} questions. Try completing the full session next time.</p><p>Use specific examples and organize answers into clear steps.</p>`
                : "<p>Continue improving answer structure, relevance and technical clarity. Use the feedback for each answer to choose what to practise next.</p>"
        );

        setHTML(
            "liveFinalReport",
            answers.length
                ? answers.map((item, index) => {
                    const feedback = item.feedback || {};
                    return `
                        <article class="report-answer">
                            <h4>Question ${index + 1}</h4>
                            <p><strong>Question:</strong> ${escapeHTML(item.question)}</p>
                            <p><strong>Your answer:</strong> ${escapeHTML(item.answer)}</p>
                            <p><strong>Feedback:</strong> ${escapeHTML(feedback.feedback || feedback.message || "Answer recorded.")}</p>
                        </article>
                    `;
                }).join("")
                : "<p>No answers were submitted during this interview.</p>"
        );

        const session = {
            type: "Live AI Interview",
            role: live.role,
            interviewType: live.type,
            experience: live.experience,
            score,
            correct: null,
            total: live.questions.length,
            attempted: count,
            durationSeconds: elapsed,
            answers: answers.map((item) => ({
                question: item.question,
                answer: item.answer,
                feedback: item.feedback
            }))
        };

        state.lastLiveReport = session;
        saveSession(session);

        setScreen("liveResultsScreen");
        showToast("Your interview report is ready.", "success");
    }

    $("retryLive")?.addEventListener("click", () => {
        setScreen("liveSetupScreen");
    });

    $("startMcqFromLive")?.addEventListener("click", () => {
        setScreen("mcqSetupScreen");
    });

    /* ========================================================
       13. REPORT EXPORT
       ======================================================== */

    $("downloadInterviewReport")?.addEventListener("click", () => {
        const report = state.lastLiveReport;

        if (!report) {
            showToast("Complete an interview before exporting its report.", "warning");
            return;
        }

        const date = new Date().toLocaleString();

        const lines = [
            "EDUVISION AI — MOCK INTERVIEW REPORT",
            "====================================",
            `Student: ${getProfileName()}`,
            `Date: ${date}`,
            `Role: ${report.role}`,
            `Interview type: ${report.interviewType}`,
            `Experience level: ${report.experience}`,
            `Overall score: ${report.score}%`,
            `Answers submitted: ${report.attempted}/${report.total}`,
            "",
            "ANSWER REVIEW",
            "-------------"
        ];

        report.answers.forEach((item, index) => {
            lines.push(
                "",
                `Question ${index + 1}: ${item.question}`,
                `Your answer: ${item.answer}`,
                `Feedback: ${item.feedback?.feedback || item.feedback?.message || "Answer recorded."}`
            );
        });

        lines.push(
            "",
            "Note: Scores are practice guidance and are not a formal hiring assessment."
        );

        downloadTextFile(
            `EduVision-Interview-Report-${new Date().toISOString().slice(0, 10)}.txt`,
            lines.join("\n")
        );

        showToast("Interview report exported.", "success");
    });

    function downloadTextFile(filename, content) {
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();

        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    /* ========================================================
       14. SESSION HISTORY
       ======================================================== */

    function renderRecentSessions() {
        const container = $("recentSessions");
        if (!container) return;

        const sessions = readSessions().slice(0, 4);

        if (!sessions.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon"><i class="fa-regular fa-folder-open"></i></span>
                    <strong>Your interview journey starts here</strong>
                    <p>Complete your first session to see your results here.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = sessions.map((session) => `
            <article class="session-row">
                <div class="session-row-icon">
                    <i class="fa-solid ${session.type === "MCQ Practice" ? "fa-clipboard-check" : "fa-microphone-lines"}"></i>
                </div>
                <div class="session-row-copy">
                    <strong>${escapeHTML(session.type)}</strong>
                    <span>${escapeHTML(session.role || "Practice session")} · ${formatDate(session.date)}</span>
                </div>
                <div class="session-row-score">
                    <strong>${Number(session.score || 0)}%</strong>
                    <small>Score</small>
                </div>
            </article>
        `).join("");
    }

    function renderHistory() {
        const container = $("historySessions");
        if (!container) return;

        const sessions = readSessions();

        if (!sessions.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon"><i class="fa-regular fa-folder-open"></i></span>
                    <strong>No sessions yet</strong>
                    <p>Your completed sessions will appear here.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = sessions.map((session) => `
            <article class="history-row">
                <div class="history-row-icon">
                    <i class="fa-solid ${session.type === "MCQ Practice" ? "fa-clipboard-check" : "fa-microphone-lines"}"></i>
                </div>
                <div class="history-row-content">
                    <strong>${escapeHTML(session.type)}</strong>
                    <p>${escapeHTML(session.role || "Practice session")}</p>
                    <small>${formatDate(session.date)}</small>
                </div>
                <div class="history-row-result">
                    <strong>${Number(session.score || 0)}%</strong>
                    <span>${Number(session.attempted || 0)} answers</span>
                </div>
            </article>
        `).join("");
    }

    function formatDate(value) {
        if (!value) return "Recently completed";

        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "Recently completed";

        return date.toLocaleDateString([], {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    /* ========================================================
       15. TEXTAREA AND BASIC UI POLISH
       ======================================================== */

    $("liveAnswerInput")?.addEventListener("input", (event) => {
        const input = event.target;
        input.style.height = "auto";
        input.style.height = `${Math.min(input.scrollHeight, 180)}px`;
    });

    $("liveAnswerInput")?.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            $("liveAnswerForm")?.requestSubmit();
        }
    });

    document.querySelectorAll(".sidebar .nav-item").forEach((item) => {
        item.addEventListener("click", () => {
            document.querySelectorAll(".sidebar .nav-item")
                .forEach((nav) => nav.classList.remove("active"));
            item.classList.add("active");
        });
    });

    /* ========================================================
       16. INITIALIZE
       ======================================================== */

    initSpeechRecognition();
    renderRecentSessions();
    renderHistory();

    try {
        const profile = safeJSON(localStorage.getItem(PROFILE_KEY), null);
        if (profile && typeof profile === "object") {
            console.info("Previous interview preferences available.");
        }
    } catch (_) {}

    console.log("EduVision AI Mock Interview initialized successfully.");
});
