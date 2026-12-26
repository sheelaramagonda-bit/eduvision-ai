/* ============================================================
   EDUVISION AI — SKILL GAP ANALYZER
   AI Analysis + Personalized Learning Roadmap
   Flask API | Skill Matching | YouTube Resources
   Progress Tracking | Feature Card Navigation
   ============================================================ */
 
document.addEventListener("DOMContentLoaded", () => {
    "use strict";
 
    const $ = (id) => document.getElementById(id);
 
    const STORAGE_KEY = "eduvision_skill_gap_progress_v1";
 
    const state = {
        skills: [],
        analysis: null,
        completedTopics: new Set(),
        activeTopic: null,
        activeStage: 0,
        analysisRequest: 0
    };
 
    // A topic is completed when the user returns to EduVision after opening
    // one of that topic's learning resources in another tab/window.
    let pendingResourceTopicId = null;
    let resourceTabWasLeft = false;
    let resourceReturnListenersBound = false;
 
    function completePendingResourceTopic() {
        if (!pendingResourceTopicId || !resourceTabWasLeft) return;
 
        const topicId = pendingResourceTopicId;
        pendingResourceTopicId = null;
        resourceTabWasLeft = false;
 
        if (!state.completedTopics.has(topicId)) {
            toggleCompleted(topicId);
        }
    }
 
    function trackLearningResourceReturn() {
        if (!state.activeTopic) return;
 
        pendingResourceTopicId = state.activeTopic.id;
        resourceTabWasLeft = false;
 
        if (resourceReturnListenersBound) return;
        resourceReturnListenersBound = true;
 
        window.addEventListener("blur", () => {
            if (pendingResourceTopicId) resourceTabWasLeft = true;
        });
 
        window.addEventListener("focus", completePendingResourceTopic);
 
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") {
                if (pendingResourceTopicId) resourceTabWasLeft = true;
            } else {
                completePendingResourceTopic();
            }
        });
    }
 
    // =========================================================
    // FEATURE CARDS — NAVIGATE TO PAGE SECTIONS
    // =========================================================
 
    function bindFeatureCardShortcuts() {
        const cards = document.querySelectorAll(
            ".feature-card[data-scroll-target]"
        );
 
        cards.forEach((card, index) => {
            const navigateToSection = () => {
                const targetId = card.dataset.scrollTarget;
                let target = targetId ? $(targetId) : null;
 
                if (index === 0) {
                    target = $("profilePanel") || target;
                } else if (index === 1) {
                    target = state.analysis
                        ? $("resultsSection")
                        : ($("profilePanel") || target);
                } else if (index === 2) {
                    target =
                        $("roadmapSection") ||
                        $("roadmapContainer") ||
                        target;
                } else if (index === 3) {
                    target =
                        $("progressSummary") ||
                        $("progressSection") ||
                        $("roadmapProgressFill")?.closest(
                            "section, article, .progress-card, .progress-panel"
                        ) ||
                        $("roadmapSection") ||
                        $("roadmapContainer") ||
                        target;
                }
 
                if (!target) {
                    showToast(
                        "This section could not be found. Check its HTML ID.",
                        "info"
                    );
                    console.warn(
                        "Feature card target not found:",
                        targetId
                    );
                    return;
                }
 
                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
 
                target.classList.add("shortcut-highlight");
 
                window.setTimeout(() => {
                    target.classList.remove("shortcut-highlight");
                }, 1600);
 
                if (index === 0) {
                    window.setTimeout(() => {
                        $("educationLevel")?.focus({
                            preventScroll: true
                        });
                    }, 450);
                }
 
                if (index === 1 && !state.analysis) {
                    $("careerSelect")?.focus({
                        preventScroll: true
                    });
                }
            };
 
            card.style.cursor = "pointer";
            card.setAttribute("role", "button");
            card.setAttribute("tabindex", "0");
 
            card.addEventListener("click", navigateToSection);
 
            card.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigateToSection();
                }
            });
        });
    }
 
    // =========================================================
    // CAREER SKILL DATABASE — LOCAL FALLBACK
    // =========================================================
 
    const careerSkills = {
        "software engineer": {
            skills: [
                "Programming Fundamentals", "Python", "Data Structures",
                "Algorithms", "OOP", "SQL", "Git", "Problem Solving",
                "Testing", "APIs"
            ],
            stages: [
                {
                    title: "Programming Foundations",
                    topics: [
                        "Programming Fundamentals",
                        "Variables and Data Types",
                        "Control Flow",
                        "Functions",
                        "Object-Oriented Programming"
                    ]
                },
                {
                    title: "Data Structures & Algorithms",
                    topics: [
                        "Arrays and Strings",
                        "Linked Lists and Stacks",
                        "Searching and Sorting",
                        "Algorithm Complexity",
                        "Problem Solving Practice"
                    ]
                },
                {
                    title: "Databases & Backend",
                    topics: [
                        "SQL Fundamentals",
                        "Database Design",
                        "REST API Development",
                        "Authentication Basics",
                        "Backend Testing"
                    ]
                },
                {
                    title: "Professional Development",
                    topics: [
                        "Git and GitHub",
                        "Unit Testing",
                        "Clean Code Principles",
                        "Building a Portfolio Project",
                        "Deployment Fundamentals"
                    ]
                }
            ]
        },
 
        "full stack developer": {
            skills: [
                "HTML", "CSS", "JavaScript", "React", "Node.js",
                "Express.js", "SQL", "Git", "REST APIs", "Deployment"
            ],
            stages: [
                {
                    title: "Web Foundations",
                    topics: [
                        "HTML Fundamentals",
                        "CSS Layout and Responsive Design",
                        "JavaScript Fundamentals",
                        "DOM Manipulation",
                        "Git and GitHub"
                    ]
                },
                {
                    title: "Modern Frontend",
                    topics: [
                        "React Fundamentals",
                        "React Components and Props",
                        "State Management",
                        "Responsive UI Design",
                        "Frontend API Integration"
                    ]
                },
                {
                    title: "Backend Engineering",
                    topics: [
                        "Node.js Fundamentals",
                        "Express.js",
                        "REST API Development",
                        "SQL and Database Design",
                        "Authentication and Security"
                    ]
                },
                {
                    title: "Deployment & DevOps",
                    topics: [
                        "Environment Variables",
                        "Testing Web Applications",
                        "GitHub Projects",
                        "Cloud Deployment",
                        "Building a Full-Stack Project"
                    ]
                }
            ]
        },
 
        "frontend developer": {
            skills: [
                "HTML", "CSS", "JavaScript", "Responsive Design", "React",
                "Git", "Accessibility", "APIs", "Testing",
                "Performance Optimization"
            ],
            stages: [
                {
                    title: "Web Foundations",
                    topics: [
                        "Semantic HTML",
                        "CSS Fundamentals",
                        "Flexbox and Grid",
                        "Responsive Design",
                        "Accessibility Basics"
                    ]
                },
                {
                    title: "JavaScript Mastery",
                    topics: [
                        "JavaScript Fundamentals",
                        "DOM Manipulation",
                        "Events and Forms",
                        "Promises and Async Await",
                        "Working with APIs"
                    ]
                },
                {
                    title: "Modern Frontend",
                    topics: [
                        "React Fundamentals",
                        "Components and Props",
                        "React Hooks",
                        "Routing and State",
                        "Frontend Testing"
                    ]
                },
                {
                    title: "Production Skills",
                    topics: [
                        "Web Performance",
                        "Browser Developer Tools",
                        "Git and GitHub",
                        "Accessibility Audits",
                        "Frontend Portfolio Project"
                    ]
                }
            ]
        },
 
        "backend developer": {
            skills: [
                "Python", "Java", "Node.js", "SQL", "Database Design",
                "REST APIs", "Git", "Authentication", "Testing", "Deployment"
            ],
            stages: [
                {
                    title: "Programming Foundations",
                    topics: [
                        "Python or Java Fundamentals",
                        "Functions and OOP",
                        "Error Handling",
                        "Data Structures",
                        "Git Essentials"
                    ]
                },
                {
                    title: "Database Engineering",
                    topics: [
                        "SQL Fundamentals",
                        "Database Relationships",
                        "Joins and Queries",
                        "Database Normalization",
                        "Database Security"
                    ]
                },
                {
                    title: "API Development",
                    topics: [
                        "HTTP Fundamentals",
                        "REST API Design",
                        "Request Validation",
                        "Authentication and Authorization",
                        "API Testing"
                    ]
                },
                {
                    title: "Production Backend",
                    topics: [
                        "Logging and Debugging",
                        "Automated Testing",
                        "Caching Fundamentals",
                        "Environment Configuration",
                        "Backend Deployment"
                    ]
                }
            ]
        },
 
        "web developer": {
            skills: [
                "HTML", "CSS", "JavaScript", "Responsive Design", "Git",
                "APIs", "Accessibility", "React", "Testing", "Deployment"
            ],
            stages: [
                {
                    title: "Web Foundations",
                    topics: [
                        "HTML Fundamentals",
                        "CSS Styling",
                        "Responsive Layouts",
                        "JavaScript Basics",
                        "Git and GitHub"
                    ]
                },
                {
                    title: "Interactive Websites",
                    topics: [
                        "DOM Manipulation",
                        "Form Validation",
                        "JavaScript Events",
                        "Fetch API",
                        "Browser Storage"
                    ]
                },
                {
                    title: "Modern Development",
                    topics: [
                        "React Fundamentals",
                        "Reusable Components",
                        "Website Accessibility",
                        "Performance Optimization",
                        "Testing"
                    ]
                },
                {
                    title: "Build & Launch",
                    topics: [
                        "Portfolio Website",
                        "SEO Fundamentals",
                        "Deployment",
                        "Custom Domains",
                        "Project Documentation"
                    ]
                }
            ]
        },
 
        "python developer": {
            skills: [
                "Python", "OOP", "Data Structures", "SQL", "Git",
                "APIs", "Testing", "Debugging", "Flask", "Deployment"
            ],
            stages: [
                {
                    title: "Python Foundations",
                    topics: [
                        "Python Syntax and Variables",
                        "Conditions and Loops",
                        "Functions",
                        "Lists and Dictionaries",
                        "File Handling"
                    ]
                },
                {
                    title: "Intermediate Python",
                    topics: [
                        "Object-Oriented Programming",
                        "Exceptions",
                        "Modules and Packages",
                        "Virtual Environments",
                        "Unit Testing"
                    ]
                },
                {
                    title: "Backend Development",
                    topics: [
                        "SQL Fundamentals",
                        "Flask Fundamentals",
                        "REST APIs",
                        "Authentication",
                        "Database Integration"
                    ]
                },
                {
                    title: "Professional Projects",
                    topics: [
                        "Git and GitHub",
                        "Debugging Techniques",
                        "API Integration",
                        "Deployment",
                        "Building a Python Portfolio"
                    ]
                }
            ]
        },
 
        "data analyst": {
            skills: [
                "Excel", "SQL", "Python", "Statistics", "Power BI",
                "Data Cleaning", "Data Visualization", "Communication",
                "Dashboards", "Critical Thinking"
            ],
            stages: [
                {
                    title: "Data Foundations",
                    topics: [
                        "Spreadsheet Fundamentals",
                        "Excel Formulas",
                        "Data Cleaning",
                        "Descriptive Statistics",
                        "Data Quality"
                    ]
                },
                {
                    title: "SQL & Data Analysis",
                    topics: [
                        "SQL SELECT Queries",
                        "Filtering and Aggregation",
                        "Joins and Subqueries",
                        "Window Functions",
                        "Exploratory Data Analysis"
                    ]
                },
                {
                    title: "Visualization & Insights",
                    topics: [
                        "Power BI Fundamentals",
                        "Data Modeling",
                        "Dashboard Design",
                        "Chart Selection",
                        "Communicating Insights"
                    ]
                },
                {
                    title: "Portfolio & Practice",
                    topics: [
                        "Python for Data Analysis",
                        "Pandas Fundamentals",
                        "Real-World Case Studies",
                        "Data Analyst Portfolio",
                        "Presenting Findings"
                    ]
                }
            ]
        },
 
        "data scientist": {
            skills: [
                "Python", "SQL", "Statistics", "Probability", "Pandas",
                "NumPy", "Machine Learning", "Data Visualization",
                "Feature Engineering", "Model Evaluation"
            ],
            stages: [
                {
                    title: "Mathematics & Python",
                    topics: [
                        "Python Fundamentals",
                        "NumPy and Pandas",
                        "Probability Basics",
                        "Descriptive Statistics",
                        "Linear Algebra Essentials"
                    ]
                },
                {
                    title: "Data Exploration",
                    topics: [
                        "Data Cleaning",
                        "Exploratory Data Analysis",
                        "Visualization with Python",
                        "SQL for Analytics",
                        "Feature Engineering"
                    ]
                },
                {
                    title: "Machine Learning",
                    topics: [
                        "Supervised Learning",
                        "Unsupervised Learning",
                        "Model Evaluation",
                        "Feature Selection",
                        "Avoiding Overfitting"
                    ]
                },
                {
                    title: "Applied Data Science",
                    topics: [
                        "Building ML Pipelines",
                        "Experiment Tracking",
                        "Model Deployment",
                        "Real-World Data Project",
                        "Portfolio Documentation"
                    ]
                }
            ]
        },
 
        "ai engineer": {
            skills: [
                "Python", "Linear Algebra", "Statistics", "Machine Learning",
                "Deep Learning", "APIs", "Data Processing", "Git",
                "Model Evaluation", "Deployment"
            ],
            stages: [
                {
                    title: "AI Foundations",
                    topics: [
                        "Python for AI",
                        "NumPy Fundamentals",
                        "Linear Algebra",
                        "Probability and Statistics",
                        "Data Preparation"
                    ]
                },
                {
                    title: "Machine Learning",
                    topics: [
                        "Supervised Learning",
                        "Unsupervised Learning",
                        "Model Evaluation",
                        "Feature Engineering",
                        "Scikit-learn"
                    ]
                },
                {
                    title: "Deep Learning & AI",
                    topics: [
                        "Neural Network Fundamentals",
                        "Deep Learning Basics",
                        "Natural Language Processing",
                        "Large Language Model Concepts",
                        "AI API Integration"
                    ]
                },
                {
                    title: "AI Engineering",
                    topics: [
                        "Building AI Applications",
                        "Prompt Engineering",
                        "Model Evaluation",
                        "AI Application Security",
                        "Deploying an AI Project"
                    ]
                }
            ]
        },
 
        "machine learning engineer": {
            skills: [
                "Python", "Statistics", "Linear Algebra", "NumPy",
                "Pandas", "Machine Learning", "Deep Learning", "Git",
                "Model Evaluation", "Deployment"
            ],
            stages: [
                {
                    title: "Mathematics & Coding",
                    topics: [
                        "Python Fundamentals",
                        "NumPy and Pandas",
                        "Probability",
                        "Linear Algebra",
                        "Statistics"
                    ]
                },
                {
                    title: "Machine Learning",
                    topics: [
                        "Regression",
                        "Classification",
                        "Clustering",
                        "Feature Engineering",
                        "Model Evaluation"
                    ]
                },
                {
                    title: "Deep Learning",
                    topics: [
                        "Neural Networks",
                        "Backpropagation",
                        "Deep Learning Frameworks",
                        "Computer Vision Basics",
                        "NLP Fundamentals"
                    ]
                },
                {
                    title: "ML Engineering",
                    topics: [
                        "Model Pipelines",
                        "Experiment Tracking",
                        "Model Serving",
                        "Monitoring Models",
                        "Deploying ML Applications"
                    ]
                }
            ]
        },
 
        "ui/ux designer": {
            skills: [
                "Design Principles", "Typography", "Color Theory",
                "Wireframing", "Prototyping", "Figma", "User Research",
                "Usability Testing", "Accessibility", "Design Systems"
            ],
            stages: [
                {
                    title: "Design Foundations",
                    topics: [
                        "Visual Design Principles",
                        "Color Theory",
                        "Typography",
                        "Spacing and Layout",
                        "Accessibility Basics"
                    ]
                },
                {
                    title: "User Research",
                    topics: [
                        "User Personas",
                        "User Interviews",
                        "Journey Mapping",
                        "Information Architecture",
                        "Usability Testing"
                    ]
                },
                {
                    title: "UI & Prototyping",
                    topics: [
                        "Figma Fundamentals",
                        "Wireframing",
                        "Interactive Prototypes",
                        "Responsive UI Design",
                        "Design Systems"
                    ]
                },
                {
                    title: "Portfolio & Delivery",
                    topics: [
                        "Design Handoff",
                        "Design Case Studies",
                        "Usability Improvements",
                        "Portfolio Presentation",
                        "Product Design Project"
                    ]
                }
            ]
        },
 
        "cybersecurity analyst": {
            skills: [
                "Networking", "Linux", "Security Fundamentals", "Python",
                "SIEM", "Incident Response", "Risk Assessment",
                "Cryptography", "Access Control", "Log Analysis"
            ],
            stages: [
                {
                    title: "Security Foundations",
                    topics: [
                        "Networking Fundamentals",
                        "Operating System Basics",
                        "Linux Command Line",
                        "Security Principles",
                        "Common Cyber Threats"
                    ]
                },
                {
                    title: "Defensive Security",
                    topics: [
                        "Log Analysis",
                        "SIEM Fundamentals",
                        "Incident Response",
                        "Threat Intelligence",
                        "Access Control"
                    ]
                },
                {
                    title: "Security Analysis",
                    topics: [
                        "Risk Assessment",
                        "Cryptography Fundamentals",
                        "Vulnerability Management",
                        "Security Monitoring",
                        "Digital Forensics Basics"
                    ]
                },
                {
                    title: "Practical Security",
                    topics: [
                        "Security Lab Fundamentals",
                        "Incident Investigation",
                        "Security Reporting",
                        "Security Frameworks",
                        "Defensive Security Portfolio"
                    ]
                }
            ]
        },
 
        "cloud engineer": {
            skills: [
                "Linux", "Networking", "Cloud Fundamentals", "Python",
                "Git", "Docker", "CI/CD", "Security", "Monitoring",
                "Infrastructure as Code"
            ],
            stages: [
                {
                    title: "Cloud Foundations",
                    topics: [
                        "Networking Fundamentals",
                        "Linux Essentials",
                        "Cloud Computing Basics",
                        "Identity and Access Management",
                        "Cloud Storage"
                    ]
                },
                {
                    title: "Cloud Infrastructure",
                    topics: [
                        "Virtual Machines",
                        "Virtual Networks",
                        "Databases in the Cloud",
                        "Load Balancing",
                        "Cloud Security"
                    ]
                },
                {
                    title: "Automation & Containers",
                    topics: [
                        "Python Automation",
                        "Docker Fundamentals",
                        "CI/CD Pipelines",
                        "Infrastructure as Code",
                        "Configuration Management"
                    ]
                },
                {
                    title: "Production Operations",
                    topics: [
                        "Cloud Monitoring",
                        "Logging and Alerts",
                        "Backup and Recovery",
                        "Cost Optimization",
                        "Deploying a Cloud Project"
                    ]
                }
            ]
        },
 
        "devops engineer": {
            skills: [
                "Linux", "Git", "Python", "Docker", "Kubernetes",
                "CI/CD", "Cloud", "Networking", "Monitoring",
                "Infrastructure as Code"
            ],
            stages: [
                {
                    title: "Systems Foundations",
                    topics: [
                        "Linux Command Line",
                        "Networking Fundamentals",
                        "Git and GitHub",
                        "Shell Scripting",
                        "Python Automation"
                    ]
                },
                {
                    title: "Containers & CI/CD",
                    topics: [
                        "Docker Fundamentals",
                        "Container Images",
                        "CI/CD Concepts",
                        "GitHub Actions",
                        "Automated Testing"
                    ]
                },
                {
                    title: "Cloud & Orchestration",
                    topics: [
                        "Cloud Fundamentals",
                        "Kubernetes Basics",
                        "Container Orchestration",
                        "Infrastructure as Code",
                        "Secrets Management"
                    ]
                },
                {
                    title: "Reliable Operations",
                    topics: [
                        "Monitoring and Logging",
                        "Deployment Strategies",
                        "Incident Response",
                        "Security Automation",
                        "DevOps Portfolio Project"
                    ]
                }
            ]
        },
 
        "product manager": {
            skills: [
                "Communication", "User Research", "Product Strategy",
                "Roadmapping", "Data Analysis", "Prioritization", "Agile",
                "Stakeholder Management", "UX Fundamentals", "Metrics"
            ],
            stages: [
                {
                    title: "Product Foundations",
                    topics: [
                        "Product Management Basics",
                        "Understanding User Problems",
                        "Product Discovery",
                        "Market Research",
                        "Product Vision"
                    ]
                },
                {
                    title: "Strategy & Planning",
                    topics: [
                        "Product Roadmaps",
                        "Prioritization Frameworks",
                        "Writing User Stories",
                        "Agile Fundamentals",
                        "Requirements Definition"
                    ]
                },
                {
                    title: "Data & Delivery",
                    topics: [
                        "Product Metrics",
                        "A/B Testing Fundamentals",
                        "Analytics Basics",
                        "Stakeholder Communication",
                        "Sprint Planning"
                    ]
                },
                {
                    title: "Portfolio & Practice",
                    topics: [
                        "Product Case Studies",
                        "PRD Writing",
                        "Product Launch Planning",
                        "Product Sense Practice",
                        "Portfolio Presentation"
                    ]
                }
            ]
        }
    };
 
    // =========================================================
    // SKILL NORMALIZATION
    // =========================================================
 
    const aliases = {
        "js": "JavaScript",
        "javascript": "JavaScript",
        "html5": "HTML",
        "css3": "CSS",
        "reactjs": "React",
        "react.js": "React",
        "nodejs": "Node.js",
        "node.js": "Node.js",
        "express": "Express.js",
        "mongodb": "MongoDB",
        "powerbi": "Power BI",
        "power bi": "Power BI",
        "py": "Python",
        "github": "Git",
        "git hub": "Git",
        "ml": "Machine Learning",
        "rest api": "REST APIs",
        "api": "APIs",
        "ui ux": "UI/UX Design"
    };
 
    const titleCase = (value) =>
        value.replace(/\s+/g, " ").trim().replace(
            /\b[a-z]/g,
            (char) => char.toUpperCase()
        );
 
    function normalizeSkill(value) {
        const cleaned = String(value || "")
            .replace(/\s+/g, " ")
            .trim();
 
        if (!cleaned) return "";
 
        return aliases[cleaned.toLowerCase()] || titleCase(cleaned);
    }
 
    function normalizeKey(value) {
        return String(value || "")
            .trim()
            .toLowerCase()
            .replace(/\s+/g, " ");
    }
 
    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, (char) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }
 
    function setText(id, value) {
        const element = $(id);
        if (element) element.textContent = value;
    }
 
    // =========================================================
    // TOAST NOTIFICATIONS
    // =========================================================
 
    function showToast(message, type = "info") {
        const container = $("toastContainer");
 
        if (!container) {
            console.log(message);
            return;
        }
 
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
 
        const iconName = type === "success"
            ? "fa-circle-check"
            : type === "error"
                ? "fa-circle-exclamation"
                : "fa-circle-info";
 
        toast.innerHTML = `
            <i class="fa-solid ${iconName}"></i>
            <span>${escapeHTML(message)}</span>
        `;
 
        container.appendChild(toast);
 
        requestAnimationFrame(() => {
            toast.classList.add("toast-visible");
        });
 
        window.setTimeout(() => {
            toast.classList.remove("toast-visible");
            window.setTimeout(() => toast.remove(), 300);
        }, 3200);
    }
 
    // =========================================================
    // CAREER INPUT — DROPDOWN OR CUSTOM CAREER
    // =========================================================
 
    function getCareer() {
        const customInput = $("careerCustomInput");
        const select = $("careerSelect");
 
        if (customInput && customInput.value.trim()) {
            return customInput.value.trim();
        }
 
        return select ? select.value.trim() : "";
    }
 
    function getCareerData(career) {
        const key = normalizeKey(career);
 
        if (careerSkills[key]) {
            return careerSkills[key];
        }
 
        const generic = {
            skills: [
                "Communication",
                "Problem Solving",
                "Critical Thinking",
                "Digital Literacy",
                "Research Skills",
                "Project Management",
                "Teamwork",
                "Domain Fundamentals",
                "Data Analysis",
                "Professional Portfolio"
            ],
            stages: [
                {
                    title: "Core Foundations",
                    topics: [
                        `${career} Fundamentals`,
                        "Essential Concepts",
                        "Industry Terminology",
                        "Core Tools and Technologies"
                    ]
                },
                {
                    title: "Practical Skills",
                    topics: [
                        "Hands-on Practice",
                        "Problem Solving",
                        "Industry Tools",
                        "Real-World Exercises"
                    ]
                },
                {
                    title: "Applied Projects",
                    topics: [
                        "Project Planning",
                        "Build a Practical Project",
                        "Testing and Feedback",
                        "Document Your Work"
                    ]
                },
                {
                    title: "Career Readiness",
                    topics: [
                        "Industry Best Practices",
                        "Professional Communication",
                        "Portfolio Development",
                        "Interview Preparation"
                    ]
                }
            ]
        };
 
        if (
            key.includes("software") ||
            key.includes("developer") ||
            key.includes("engineer")
        ) {
            generic.skills = [
                "Programming Fundamentals",
                "Problem Solving",
                "Git",
                "Data Structures",
                "SQL",
                "APIs",
                "Testing",
                "Security",
                "Deployment",
                "Portfolio Project"
            ];
        }
 
        return generic;
    }
 
    // =========================================================
    // SKILL CHIPS
    // =========================================================
 
    function getUserSkills() {
        return [...state.skills];
    }
 
    function renderSkillChips() {
        const container = $("skillChips");
        if (!container) return;
 
        container.innerHTML = "";
 
        state.skills.forEach((skill, index) => {
            const chip = document.createElement("span");
            chip.className = "skill-chip";
 
            chip.innerHTML = `
                <span>${escapeHTML(skill)}</span>
                <button
                    type="button"
                    aria-label="Remove ${escapeHTML(skill)}"
                    title="Remove skill"
                >
                    <i class="fa-solid fa-xmark"></i>
                </button>
            `;
 
            chip.querySelector("button").addEventListener("click", () => {
                state.skills.splice(index, 1);
                renderSkillChips();
                saveState();
 
                if (state.analysis && state.skills.length) {
                    analyseSkills(true);
                } else if (state.analysis) {
                    state.analysis = null;
                    $("resultsSection")?.classList.add("hidden");
                }
            });
 
            container.appendChild(chip);
        });
 
        setText("skillCounter", state.skills.length);
 
        $("skillsEntry")?.classList.toggle(
            "has-skills",
            state.skills.length > 0
        );
    }
 
    function addSkill(value, quiet = false) {
        const skill = normalizeSkill(value);
 
        if (!skill) {
            if (!quiet) {
                showToast("Enter a skill before adding it.", "error");
            }
            return;
        }
 
        const duplicate = state.skills.some(
            (existing) =>
                normalizeKey(existing) === normalizeKey(skill)
        );
 
        if (duplicate) {
            if (!quiet) {
                showToast(`${skill} is already in your skills list.`, "info");
            }
            return;
        }
 
        state.skills.push(skill);
        renderSkillChips();
 
        if ($("skillsInputBox")) {
            $("skillsInputBox").value = "";
        }
 
        saveState();
 
        if (state.analysis) {
            analyseSkills(true);
        }
 
        if (!quiet) {
            showToast(`${skill} added to your profile.`, "success");
        }
    }
 
    // =========================================================
    // LOCAL ANALYSIS FALLBACK
    // =========================================================
 
    function findMatchingSkills(required, current) {
        const normalizedCurrent = current.map(normalizeKey);
 
        const existing = required.filter((requiredSkill) => {
            const target = normalizeKey(requiredSkill);
 
            return normalizedCurrent.some((skill) =>
                skill === target ||
                skill.includes(target) ||
                target.includes(skill)
            );
        });
 
        const missing = required.filter(
            (skill) => !existing.includes(skill)
        );
 
        return { existing, missing };
    }
 
    function buildLocalAnalysis(career) {
        const data = getCareerData(career);
        const matches = findMatchingSkills(
            data.skills,
            getUserSkills()
        );
 
        const percentage = data.skills.length
            ? Math.round(
                matches.existing.length / data.skills.length * 100
            )
            : 0;
 
        return {
            career,
            education:
                $("educationLevel")?.selectedOptions[0]?.textContent || "",
            experience:
                $("experienceLevel")?.selectedOptions[0]?.textContent || "",
            existing: matches.existing,
            missing: matches.missing,
            required: data.skills,
            percentage,
            stages: data.stages,
            summary:
                `Your current skills align with ${percentage}% of the mapped skills for ${career}.`,
            apiRoadmap: [],
            analysisMode: "local"
        };
    }
 
    // =========================================================
    // AI ANALYSIS — FLASK API INTEGRATION
    // POST /api/skill-gap-analyzer/analyze
    // =========================================================
 
    async function analyseSkills(silent = false) {
        const career = getCareer();
 
        if (!career) {
            if (!silent) {
                showToast(
                    "Please select or enter your target career first.",
                    "error"
                );
            }
 
            $("careerSelect")?.focus();
            $("careerCustomInput")?.focus();
            return;
        }
 
        if (state.skills.length === 0) {
            if (!silent) {
                showToast(
                    "Add at least one current skill to analyse your profile.",
                    "error"
                );
            }
 
            $("skillsInputBox")?.focus();
            return;
        }
 
        const requestId = ++state.analysisRequest;
        const button = $("analyzeButton");
        const originalButtonHTML = button?.innerHTML;
 
        if (button && !silent) {
            button.disabled = true;
            button.classList.add("is-loading");
            button.innerHTML = `
                <span class="button-sparkle">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                </span>
                Analysing Your Skills...
            `;
        }
 
        try {
            const response = await fetch(
                "/api/skill-gap-analyzer/analyze",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "same-origin",
                    body: JSON.stringify({
                        education: $("educationLevel")?.value || "",
                        experience: $("experienceLevel")?.value || "",
                        targetRole: career,
                        currentSkills: getUserSkills(),
                        certifications:
                            $("certificationsInput")?.value || "",
                        projects: $("projectsInput")?.value || ""
                    })
                }
            );
 
            let result;
 
            try {
                result = await response.json();
            } catch {
                throw new Error(
                    "The server returned an invalid response. Check your Flask API."
                );
            }
 
            if (!response.ok || !result.success) {
                throw new Error(
                    result.error || "Unable to analyse your skills."
                );
            }
 
            if (requestId !== state.analysisRequest) return;
 
            const matched = Array.isArray(result.matchedSkills)
                ? result.matchedSkills
                : [];
 
            const missing = Array.isArray(result.missingSkills)
                ? result.missingSkills
                : [];
 
            const required = Array.isArray(result.requiredSkills)
                ? result.requiredSkills
                : [...matched, ...missing];
 
            const apiRoadmap = Array.isArray(result.roadmap)
                ? result.roadmap.filter((item) =>
                    typeof item === "string" ||
                    (
                        item &&
                        typeof item === "object" &&
                        item.title
                    )
                )
                : [];
 
            const fallbackData = getCareerData(career);
 
            const stages = apiRoadmap.length
                ? [{
                    title: "Your Personalized Learning Roadmap",
                    topics: apiRoadmap.map((item) =>
                        typeof item === "string"
                            ? item
                            : item.title
                    ).filter(Boolean)
                }]
                : fallbackData.stages;
 
            const percentage = Number(result.matchPercentage);
 
            state.analysis = {
                career: result.targetRole || career,
                education:
                    $("educationLevel")?.selectedOptions[0]?.textContent || "",
                experience:
                    $("experienceLevel")?.selectedOptions[0]?.textContent || "",
                existing: matched,
                missing,
                required,
                percentage: Number.isFinite(percentage)
                    ? Math.max(0, Math.min(100, Math.round(percentage)))
                    : 0,
                stages,
                summary: result.summary || "",
                apiRoadmap,
                analysisMode: result.analysisMode || "unknown"
            };
 
            const validIds = new Set(
                getTopics().map((topic) => topic.id)
            );
 
            state.completedTopics = new Set(
                [...state.completedTopics].filter(
                    (id) => validIds.has(id)
                )
            );
 
            state.activeStage = 0;
 
            renderResults();
            saveState();
 
            if (!silent) {
                $("resultsSection")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
 
                showToast(
                    state.analysis.analysisMode === "ai"
                        ? "Your AI-powered skill analysis is ready!"
                        : "Your skill analysis is ready!",
                    "success"
                );
            }
        } catch (error) {
            if (requestId !== state.analysisRequest) return;
 
            console.error("Skill Gap Analyzer API error:", error);
 
            state.analysis = buildLocalAnalysis(career);
            renderResults();
            saveState();
 
            if (!silent) {
                showToast(
                    "AI analysis is unavailable. Showing local skill analysis instead.",
                    "info"
                );
 
                $("resultsSection")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        } finally {
            if (requestId === state.analysisRequest && button) {
                button.disabled = false;
                button.classList.remove("is-loading");
 
                button.innerHTML = originalButtonHTML || `
                    <span class="button-sparkle">
                        <i class="fa-solid fa-wand-magic-sparkles"></i>
                    </span>
                    Analyse My Skill Gap
                    <i class="fa-solid fa-arrow-right button-end-icon"></i>
                `;
            }
        }
    }
 
    // =========================================================
    // ROADMAP TOPICS
    // =========================================================
 
    function getTopics() {
        if (!state.analysis) return [];
 
        if (
            Array.isArray(state.analysis.apiRoadmap) &&
            state.analysis.apiRoadmap.length
        ) {
            return state.analysis.apiRoadmap.map((item, index) => {
                const isString = typeof item === "string";
 
                const title = isString
                    ? item
                    : item.title || `Learning Topic ${index + 1}`;
 
                const stage =
                    state.analysis.stages[0]?.title ||
                    "Personalized Learning Roadmap";
 
                return {
                    id: String(
                        !isString && item.id
                            ? item.id
                            : `ai-topic-${index}-${title
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, "-")}`
                    ),
                    title,
                    stage,
                    stageIndex: 0,
                    topicIndex: index,
                    duration:
                        !isString && item.duration
                            ? item.duration
                            : "3–5 days",
                    difficulty:
                        item && typeof item === "object" && item.difficulty
                            ? item.difficulty
                            : index < 2
                                ? "Beginner"
                                : index < 5
                                    ? "Intermediate"
                                    : "Advanced",
                    description:
                        !isString && item.description
                            ? item.description
                            : `Learn ${title} for your ${state.analysis.career} career goal.`,
                    youtubeQuery:
                        !isString && item.youtubeQuery
                            ? item.youtubeQuery
                            : `${state.analysis.career} ${title} tutorial for beginners`,
                    skills:
                        !isString && Array.isArray(item.skills)
                            ? item.skills
                            : []
                };
            });
        }
 
        return state.analysis.stages.flatMap(
            (stage, stageIndex) =>
                stage.topics.map((title, topicIndex) => ({
                    id: `${stageIndex}-${topicIndex}-${title
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")}`,
                    title,
                    stage: stage.title,
                    stageIndex,
                    topicIndex,
                    duration: topicIndex === 0 ? "25 min" : "20 min",
                    difficulty:
                        stageIndex === 0
                            ? "Beginner"
                            : stageIndex === 1
                                ? "Intermediate"
                                : "Advanced",
                    description:
                        `Learn ${title} as part of your ${state.analysis.career} learning journey. Study the fundamentals, follow a practical example, and complete a small hands-on exercise.`,
                    youtubeQuery:
                        `${state.analysis.career} ${title} tutorial for beginners`,
                    skills: []
                }))
        );
    }
 
    // =========================================================
    // RENDER ANALYSIS RESULTS
    // =========================================================
 
    function renderResults() {
        const result = state.analysis;
        if (!result) return;
 
        $("resultsSection")?.classList.remove("hidden");
 
        setText("headingCareerLabel", result.career);
        setText("resultCareer", result.career);
        setText("matchPercentage", `${result.percentage}%`);
 
        setText("existingSkillCount", result.existing.length);
        setText("missingSkillCount", result.missing.length);
        setText("existingCountBadge", result.existing.length);
        setText("missingCountBadge", result.missing.length);
        setText("roadmapStageCount", result.stages.length);
 
        setText(
            "resultSummary",
            result.summary ||
            `Your current skills align with ${result.percentage}% of the mapped skills for ${result.career}. Use your roadmap to develop the remaining skills.`
        );
 
        const ring = $("scoreRingProgress");
 
        if (ring) {
            const circumference = 2 * Math.PI * 72;
            ring.style.strokeDasharray = circumference;
            ring.style.strokeDashoffset =
                circumference * (1 - result.percentage / 100);
        }
 
        setText(
            "scoreHeadline",
            result.percentage >= 75
                ? "You're building strong career alignment"
                : result.percentage >= 45
                    ? "You're making a promising start"
                    : "Build your core foundation"
        );
 
        setText(
            "scoreDescription",
            result.missing.length
                ? `Focus next on ${result.missing.slice(0, 3).join(", ")}.`
                : "Your listed skills cover the mapped requirements. Practise through projects to strengthen your profile."
        );
 
        renderSkillList(
            "existingSkillsList",
            result.existing,
            "No direct matches yet. Keep adding skills you can use."
        );
 
        renderSkillList(
            "missingSkillsList",
            result.missing,
            "Excellent! You have listed all mapped skills for this career."
        );
 
        setText(
            "insightTitle",
            result.missing.length
                ? `Focus on ${result.missing[0]} next`
                : "Turn your skills into real projects"
        );
 
        setText(
            "insightText",
            result.missing.length
                ? `Start with ${result.missing[0]}, then move through the roadmap in order. Consistent practice can help you build confidence for ${result.career}.`
                : `Your profile covers the mapped skills. Build a portfolio project to demonstrate your abilities as a ${result.career}.`
        );
 
        setText(
            "insightPriority",
            result.missing.length ? "HIGH PRIORITY" : "NEXT LEVEL"
        );
 
        renderRoadmap();
        updateProgress();
    }
 
    function renderSkillList(id, skills, emptyMessage) {
        const container = $(id);
        if (!container) return;
 
        container.innerHTML = "";
 
        if (!skills.length) {
            const empty = document.createElement("div");
            empty.className = "skill-list-empty";
            empty.textContent = emptyMessage;
            container.appendChild(empty);
            return;
        }
 
        skills.forEach((skill) => {
            const item = document.createElement("div");
            item.className = "result-skill-item";
 
            item.innerHTML = `
                <span class="result-skill-check">
                    <i class="fa-solid ${
                        id === "existingSkillsList"
                            ? "fa-check"
                            : "fa-arrow-trend-up"
                    }"></i>
                </span>
                <span>${escapeHTML(skill)}</span>
                <span class="result-skill-status">${
                    id === "existingSkillsList" ? "Matched" : "To learn"
                }</span>
            `;
 
            container.appendChild(item);
        });
    }
 
    // =========================================================
    // ROADMAP RENDERING
    // =========================================================
 
    function renderRoadmap() {
        const container = $("roadmapContainer");
        if (!container || !state.analysis) return;
 
        const stages = state.analysis.stages;
        const allTopics = getTopics();
        const filteredSearch = normalizeKey($("globalSearch")?.value || "");
 
        container.innerHTML = "";
 
        stages.forEach((stage, stageIndex) => {
            const stageTopics = allTopics.filter((topic) =>
                topic.stageIndex === stageIndex &&
                (
                    !filteredSearch ||
                    normalizeKey(topic.title).includes(filteredSearch) ||
                    normalizeKey(stage.title).includes(filteredSearch)
                )
            );
 
            if (filteredSearch && stageTopics.length === 0) return;
 
            const totalTopics = allTopics.filter(
                (topic) => topic.stageIndex === stageIndex
            ).length;
 
            const completed = allTopics.filter(
                (topic) =>
                    topic.stageIndex === stageIndex &&
                    state.completedTopics.has(topic.id)
            ).length;
 
            const isComplete =
                totalTopics > 0 && completed === totalTopics;
 
            const card = document.createElement("article");
 
            card.className = `roadmap-stage ${
                state.activeStage === stageIndex ? "stage-active" : ""
            } ${isComplete ? "stage-completed" : ""}`;
 
            card.innerHTML = `
                <button
                    class="roadmap-stage-header"
                    type="button"
                    aria-expanded="${state.activeStage === stageIndex}"
                >
                    <span class="stage-number">
                        ${String(stageIndex + 1).padStart(2, "0")}
                    </span>
 
                    <span class="stage-header-copy">
                        <strong>${escapeHTML(stage.title)}</strong>
                        <small>${completed}/${totalTopics} topics completed</small>
                    </span>
 
                    <span class="stage-progress-mini">
                        <span style="width:${
                            totalTopics
                                ? Math.round(completed / totalTopics * 100)
                                : 0
                        }%"></span>
                    </span>
 
                    <i class="fa-solid fa-chevron-down stage-chevron"></i>
                </button>
 
                <div class="roadmap-stage-topics ${
                    state.activeStage === stageIndex
                        ? "stage-topics-open"
                        : ""
                }">
                    ${stageTopics.map((topic) => {
                        const done = state.completedTopics.has(topic.id);
 
                        return `
                            <div class="roadmap-topic ${
                                done ? "topic-completed" : ""
                            }">
                                <button
                                    class="topic-open-button"
                                    type="button"
                                    data-topic-id="${escapeHTML(topic.id)}"
                                >
                                    <span class="topic-status">
                                        <i class="fa-solid ${
                                            done ? "fa-check" : "fa-play"
                                        }"></i>
                                    </span>
 
                                    <span class="topic-copy">
                                        <strong>${escapeHTML(topic.title)}</strong>
                                        <small>
                                            ${escapeHTML(topic.duration)}
                                            · ${escapeHTML(topic.difficulty)}
                                        </small>
                                    </span>
 
                                    <i class="fa-solid fa-arrow-up-right-from-square topic-open-icon"></i>
                                </button>
 
                                <button
                                    class="topic-mark-button"
                                    type="button"
                                    data-complete-id="${escapeHTML(topic.id)}"
                                    aria-label="${
                                        done ? "Mark incomplete" : "Mark completed"
                                    }"
                                >
                                    <i class="fa-solid ${
                                        done ? "fa-circle-check" : "fa-circle"
                                    }"></i>
                                </button>
                            </div>
                        `;
                    }).join("")}
                </div>
            `;
 
            card.querySelector(".roadmap-stage-header")
                .addEventListener("click", () => {
                    state.activeStage =
                        state.activeStage === stageIndex
                            ? -1
                            : stageIndex;
 
                    renderRoadmap();
                });
 
            card.querySelectorAll("[data-topic-id]")
                .forEach((button) => {
                    button.addEventListener("click", () => {
                        openTopic(button.dataset.topicId);
                    });
                });
 
            card.querySelectorAll("[data-complete-id]")
                .forEach((button) => {
                    button.addEventListener("click", () => {
                        toggleCompleted(button.dataset.completeId);
                    });
                });
 
            container.appendChild(card);
        });
 
        if (!container.children.length) {
            container.innerHTML = `
                <div class="roadmap-empty">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <h3>No matching topics</h3>
                    <p>Try another search term.</p>
                </div>
            `;
        }
    }
 
    // =========================================================
    // TOPIC DETAILS MODAL
    // =========================================================
 
    function openTopic(topicId) {
        const topic = getTopics().find(
            (item) => item.id === topicId
        );
 
        if (!topic) return;
 
        state.activeTopic = topic;
 
        setText("modalTopicTitle", topic.title);
        setText("modalTopicStage", topic.stage);
        setText("modalTopicDescription", topic.description);
        setText("modalTopicDuration", topic.duration);
        setText("modalTopicDifficulty", topic.difficulty);
        setText("modalTopicTag", state.analysis?.career || "Learning topic");
 
        const search = encodeURIComponent(
            topic.youtubeQuery ||
            `${state.analysis?.career || ""} ${topic.title} tutorial for beginners`
        );
 
        const youtubeLink = $("youtubeTopicLink");
 
        if (youtubeLink) {
            youtubeLink.href =
                `https://www.youtube.com/results?search_query=${search}`;
            youtubeLink.target = "_blank";
            youtubeLink.rel = "noopener noreferrer";
            youtubeLink.onclick = trackLearningResourceReturn;
        }
 
        const resourceLink = $("learningResourcesLink");
 
        if (resourceLink) {
            resourceLink.href = getResourceUrl(topic.title);
            resourceLink.target = "_blank";
            resourceLink.rel = "noopener noreferrer";
            resourceLink.onclick = trackLearningResourceReturn;
        }
 
        const done = state.completedTopics.has(topic.id);
        const modalDone = $("modalDone");
 
        // Completion is automatic after returning from a learning resource.
        // Keep the existing HTML intact, but hide the old manual tick button.
        if (modalDone) {
            modalDone.hidden = true;
            modalDone.disabled = true;
        }
 
        const resourceHint = document.querySelector(
            "#topicResourcePreview span"
        );
        if (resourceHint) {
            resourceHint.textContent = done
                ? "You have completed this topic."
                : "Open a learning resource. When you return to EduVision, this topic will be marked completed automatically.";
        }
 
        $("topicCompletionMessage")?.classList.toggle("hidden", !done);
 
        const modal = $("topicModal");
 
        if (modal) {
            modal.classList.add("modal-open");
            modal.setAttribute("aria-hidden", "false");
            document.body.classList.add("modal-visible");
        }
    }
 
    function getResourceUrl(topic) {
        const encoded = encodeURIComponent(topic);
 
        if (/html|css|javascript|react|accessibility|web|dom/i.test(topic)) {
            return `https://developer.mozilla.org/en-US/search?q=${encoded}`;
        }
 
        if (/python|pandas|numpy|machine learning|data science|statistics/i.test(topic)) {
            return `https://www.google.com/search?q=${encodeURIComponent(topic + " official documentation tutorial")}`;
        }
 
        if (/sql|database/i.test(topic)) {
            return "https://www.w3schools.com/sql/";
        }
 
        if (/git|github/i.test(topic)) {
            return "https://docs.github.com/en/get-started";
        }
 
        return `https://www.google.com/search?q=${encodeURIComponent(topic + " learning documentation")}`;
    }
 
    function closeTopicModal() {
        const modal = $("topicModal");
 
        if (modal) {
            modal.classList.remove("modal-open");
            modal.setAttribute("aria-hidden", "true");
        }
 
        document.body.classList.remove("modal-visible");
    }
 
    // =========================================================
    // COMPLETION TRACKING
    // =========================================================
 
    function toggleCompleted(topicId) {
        const topic = getTopics().find(
            (item) => item.id === topicId
        );
 
        if (!topic) return;
 
        if (state.completedTopics.has(topicId)) {
            state.completedTopics.delete(topicId);
            showToast("Topic marked as incomplete.", "info");
        } else {
            state.completedTopics.add(topicId);
            showToast("Great work! Topic completed.", "success");
        }
 
        renderRoadmap();
        updateProgress();
        saveState();
 
        if (state.activeTopic?.id === topicId) {
            const done = state.completedTopics.has(topicId);
            $("topicCompletionMessage")?.classList.toggle("hidden", !done);
 
            const resourceHint = document.querySelector(
                "#topicResourcePreview span"
            );
            if (resourceHint && done) {
                resourceHint.textContent = "You have completed this topic.";
            }
        }
    }
 
    function updateProgress() {
        if (!state.analysis) return;
 
        const topics = getTopics();
 
        const completed = topics.filter(
            (topic) => state.completedTopics.has(topic.id)
        ).length;
 
        const remaining = topics.length - completed;
 
        const percentage = topics.length
            ? Math.round(completed / topics.length * 100)
            : 0;
 
        const completedStages = state.analysis.stages.filter(
            (stage, index) => {
                const stageTopics = topics.filter(
                    (topic) => topic.stageIndex === index
                );
 
                return stageTopics.length > 0 &&
                    stageTopics.every(
                        (topic) => state.completedTopics.has(topic.id)
                    );
            }
        ).length;
 
        setText("completedTopicCount", completed);
        setText("remainingTopicCount", remaining);
        setText("completedStageCount", completedStages);
        setText("careerReadinessValue", `${state.analysis.percentage}%`);
        setText("roadmapProgressPercentage", `${percentage}%`);
 
        const fill = $("roadmapProgressFill");
        if (fill) fill.style.width = `${percentage}%`;
 
        const nextTopic = topics.find(
            (topic) => !state.completedTopics.has(topic.id)
        );
 
        setText(
            "nextTopicTitle",
            nextTopic ? nextTopic.title : "All topics completed!"
        );
 
        setText(
            "nextTopicDescription",
            nextTopic
                ? `${nextTopic.stage} · ${nextTopic.duration}. Keep progressing toward your ${state.analysis.career} goal.`
                : "Wonderful work. Review your completed topics or choose a new career goal."
        );
 
        const continueButton = $("continueLearningButton");
        if (continueButton) continueButton.disabled = !nextTopic;
 
        setText("roadmapStageCount", state.analysis.stages.length);
 
        if (state.activeTopic) {
            const done = state.completedTopics.has(state.activeTopic.id);
            $("topicCompletionMessage")?.classList.toggle("hidden", !done);
        }
 
        // Additive career reveal: existing progress calculations remain unchanged.
        updateCareerLaunchState(completed, topics.length);
    }
 
    // =========================================================
    // SAVE AND RESTORE LOCAL PROGRESS
    // =========================================================
 
    function saveState() {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify({
                    skills: state.skills,
                    completedTopics: [...state.completedTopics],
                    career: getCareer(),
                    education: $("educationLevel")?.value || "undergraduate",
                    experience: $("experienceLevel")?.value || "beginner",
                    certifications: $("certificationsInput")?.value || "",
                    projects: $("projectsInput")?.value || ""
                })
            );
        } catch (error) {
            console.warn("Unable to save skill-gap progress:", error);
        }
    }
 
    function restoreState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
 
            const saved = JSON.parse(raw);
            if (!saved || typeof saved !== "object") return;
 
            state.skills = Array.isArray(saved.skills)
                ? [...new Set(
                    saved.skills.map(normalizeSkill).filter(Boolean)
                )]
                : [];
 
            state.completedTopics = new Set(
                Array.isArray(saved.completedTopics)
                    ? saved.completedTopics
                    : []
            );
 
            if ($("careerSelect") && saved.career) {
                const exists = [...$("careerSelect").options].some(
                    (option) => option.value === saved.career
                );
 
                if (exists) {
                    $("careerSelect").value = saved.career;
                } else if ($("careerCustomInput")) {
                    $("careerCustomInput").value = saved.career;
                }
            }
 
            if ($("educationLevel") && saved.education) {
                $("educationLevel").value = saved.education;
            }
 
            if ($("experienceLevel") && saved.experience) {
                $("experienceLevel").value = saved.experience;
            }
 
            if ($("certificationsInput")) {
                $("certificationsInput").value =
                    saved.certifications || "";
            }
 
            if ($("projectsInput")) {
                $("projectsInput").value = saved.projects || "";
            }
 
            renderSkillChips();
 
            if (getCareer() && state.skills.length) {
                analyseSkills(true);
            }
        } catch (error) {
            console.warn("Unable to restore skill-gap progress:", error);
        }
    }
 
    // =========================================================
    // UTILITY MODAL
    // =========================================================
 
    function openUtilityModal(title, icon, content) {
        setText("utilityModalTitle", title);
 
        const iconElement = $("utilityModalIcon");
        if (iconElement) {
            iconElement.className = `fa-solid ${icon}`;
        }
 
        const contentElement = $("utilityModalContent");
        if (contentElement) {
            contentElement.innerHTML = content;
        }
 
        const modal = $("utilityModal");
 
        if (modal) {
            modal.classList.add("modal-open");
            modal.setAttribute("aria-hidden", "false");
            document.body.classList.add("modal-visible");
        }
    }
 
    function closeUtilityModal() {
        $("utilityModal")?.classList.remove("modal-open");
        $("utilityModal")?.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-visible");
    }
 
    // =========================================================
    // USER PROFILE
    // =========================================================
 
    function initializeUserProfile() {
        const name =
            (document.body.dataset.userName || "").trim() || "Student";
 
        setText("topUserName", name);
        setText("topAvatar", name.charAt(0).toUpperCase());
    }
 
    // =========================================================
    // EVENT LISTENERS
    // =========================================================
 
    function bindEvents() {
        $("addSkillButton")?.addEventListener("click", () => {
            addSkill($("skillsInputBox")?.value);
        });
 
        $("skillsInputBox")?.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                addSkill($("skillsInputBox").value);
            }
        });
 
        document.querySelectorAll(".popular-skill").forEach((button) => {
            button.addEventListener("click", () => {
                addSkill(button.dataset.skill);
            });
        });
 
        $("analyzeButton")?.addEventListener("click", () => {
            saveState();
            analyseSkills(false);
        });
 
        $("careerSelect")?.addEventListener("change", () => {
            if ($("careerCustomInput")) {
                $("careerCustomInput").value = "";
            }
 
            setText(
                "headingCareerLabel",
                getCareer() || "Your next career"
            );
 
            if (state.analysis && state.skills.length) {
                analyseSkills(true);
            }
 
            saveState();
        });
 
        $("careerCustomInput")?.addEventListener("input", () => {
            setText(
                "headingCareerLabel",
                getCareer() || "Your next career"
            );
 
            if (state.analysis && state.skills.length) {
                analyseSkills(true);
            }
 
            saveState();
        });
 
        $("educationLevel")?.addEventListener("change", () => {
            saveState();
 
            if (state.analysis && state.skills.length) {
                analyseSkills(true);
            }
        });
 
        $("experienceLevel")?.addEventListener("change", () => {
            saveState();
 
            if (state.analysis && state.skills.length) {
                analyseSkills(true);
            }
        });
 
        $("certificationsInput")?.addEventListener("input", saveState);
        $("projectsInput")?.addEventListener("input", saveState);
 
        $("globalSearch")?.addEventListener("input", () => {
            if (state.analysis) renderRoadmap();
        });
 
        $("mobileMenuButton")?.addEventListener("click", () => {
            $("sidebar")?.classList.toggle("sidebar-open");
            $("sidebarOverlay")?.classList.toggle("overlay-visible");
        });
 
        $("sidebarOverlay")?.addEventListener("click", () => {
            $("sidebar")?.classList.remove("sidebar-open");
            $("sidebarOverlay")?.classList.remove("overlay-visible");
        });
 
        $("modalClose")?.addEventListener("click", closeTopicModal);
 
        document.querySelector(".topic-modal-backdrop")
            ?.addEventListener("click", closeTopicModal);
 
        // Topic completion is handled automatically when the user returns
        // from an opened learning resource; no manual tick is required.
        $("modalDone")?.addEventListener("click", closeTopicModal);
 
        $("practiceTopicButton")?.addEventListener("click", () => {
            if (!state.activeTopic) return;
 
            trackLearningResourceReturn();
            window.open(
                `https://www.google.com/search?q=${encodeURIComponent(
                    state.activeTopic.title + " practice exercises"
                )}`,
                "_blank",
                "noopener,noreferrer"
            );
        });
 
        $("continueLearningButton")?.addEventListener("click", () => {
            const next = getTopics().find(
                (topic) => !state.completedTopics.has(topic.id)
            );
 
            if (next) {
                openTopic(next.id);
            } else {
                showToast(
                    "You have completed every roadmap topic!",
                    "success"
                );
            }
        });
 
        $("openNextTopicButton")?.addEventListener("click", () => {
            const next = getTopics().find(
                (topic) => !state.completedTopics.has(topic.id)
            );
 
            if (next) {
                openTopic(next.id);
            } else {
                showToast(
                    "Analyse your profile to generate a roadmap.",
                    "info"
                );
            }
        });
 
        $("viewRoadmapButton")?.addEventListener("click", () => {
            $("roadmapContainer")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
 
            document.querySelectorAll(".roadmap-stage").forEach((stage) => {
                stage.classList.add("stage-expanded");
            });
 
            showToast(
                "Explore each stage to see its learning topics.",
                "info"
            );
        });
 
        $("recommendedResourcesButton")?.addEventListener("click", () => {
            if (!state.analysis) {
                showToast(
                    "Analyse your profile to receive personalized resources.",
                    "info"
                );
                return;
            }
 
            const topics = getTopics().slice(0, 5);
 
            openUtilityModal(
                "Recommended Learning Resources",
                "fa-book-open",
                `<p class="utility-intro">
                    Start with these topics for your
                    ${escapeHTML(state.analysis.career)} learning journey.
                </p>
                <div class="utility-resource-list">
                    ${topics.map((topic) => `
                        <a
                            class="utility-resource"
                            href="https://www.youtube.com/results?search_query=${encodeURIComponent(
                                topic.youtubeQuery || topic.title + " tutorial"
                            )}"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <span><i class="fa-brands fa-youtube"></i></span>
                            <strong>${escapeHTML(topic.title)}</strong>
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                        </a>
                    `).join("")}
                </div>`
            );
        });
 
        $("progressReportButton")?.addEventListener("click", () => {
            if (!state.analysis) {
                showToast(
                    "Analyse your profile to create your progress report.",
                    "info"
                );
                return;
            }
 
            const topics = getTopics();
 
            const completed = topics.filter(
                (topic) => state.completedTopics.has(topic.id)
            );
 
            openUtilityModal(
                "Your Learning Progress Report",
                "fa-chart-column",
                `<div class="progress-report">
                    <p><strong>Target career:</strong> ${escapeHTML(state.analysis.career)}</p>
                    <p><strong>Education:</strong> ${escapeHTML(state.analysis.education)}</p>
                    <p><strong>Experience:</strong> ${escapeHTML(state.analysis.experience)}</p>
                    <p><strong>Career skill match:</strong> ${state.analysis.percentage}%</p>
                    <p><strong>Topics completed:</strong> ${completed.length} of ${topics.length}</p>
                    <p><strong>Topics remaining:</strong> ${topics.length - completed.length}</p>
 
                    <div class="report-progress-track">
                        <span style="width:${
                            topics.length
                                ? completed.length / topics.length * 100
                                : 0
                        }%"></span>
                    </div>
 
                    <button
                        type="button"
                        class="button button-primary"
                        id="downloadProgressReport"
                    >
                        <i class="fa-solid fa-download"></i>
                        Download report
                    </button>
                </div>`
            );
 
            $("downloadProgressReport")?.addEventListener(
                "click",
                downloadReport
            );
        });
 
        $("utilityModalClose")?.addEventListener(
            "click",
            closeUtilityModal
        );
 
        $("utilityModalBackdrop")?.addEventListener(
            "click",
            closeUtilityModal
        );
 
        $("profileMenu")?.addEventListener("click", () => {
            showToast(
                "Your profile is managed by your EduVision AI account.",
                "info"
            );
        });
 
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeTopicModal();
                closeUtilityModal();
 
                $("sidebar")?.classList.remove("sidebar-open");
                $("sidebarOverlay")?.classList.remove("overlay-visible");
            }
        });
    }
 
    // =========================================================
    // DOWNLOAD PROGRESS REPORT
    // =========================================================
 
    function downloadReport() {
        if (!state.analysis) return;
 
        const topics = getTopics();
 
        const completed = topics.filter(
            (topic) => state.completedTopics.has(topic.id)
        );
 
        const report = [
            "EDUVISION AI — SKILL GAP ANALYSIS REPORT",
            "========================================",
            `Target career: ${state.analysis.career}`,
            `Education: ${state.analysis.education}`,
            `Experience: ${state.analysis.experience}`,
            `Career skill match: ${state.analysis.percentage}%`,
            `Analysis mode: ${state.analysis.analysisMode}`,
            "",
            "EXISTING SKILLS",
            ...(state.analysis.existing.length
                ? state.analysis.existing.map((skill) => `- ${skill}`)
                : ["- None listed"]),
            "",
            "SKILLS TO DEVELOP",
            ...(state.analysis.missing.length
                ? state.analysis.missing.map((skill) => `- ${skill}`)
                : ["- No mapped skill gaps"]),
            "",
            `Topics completed: ${completed.length}/${topics.length}`,
            "",
            "COMPLETED TOPICS",
            ...(completed.length
                ? completed.map(
                    (topic) => `- ${topic.title} (${topic.stage})`
                )
                : ["- No topics completed yet"]),
            "",
            "GENERATED: " + new Date().toLocaleString()
        ].join("\n");
 
        const blob = new Blob([report], {
            type: "text/plain;charset=utf-8"
        });
 
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
 
        link.href = url;
        link.download = "EduVision-Skill-Gap-Report.txt";
 
        document.body.appendChild(link);
        link.click();
        link.remove();
 
        URL.revokeObjectURL(url);
    }
 
 
    // =========================================================
    // CAREER ELIGIBILITY REVEAL — ADDITIVE FEATURE
    // =========================================================
 
    function getCareerRevealStorageKey() {
        const career = (state.analysis?.career || "career").toLowerCase()
            .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        return `eduvision_career_reveal_v1_${career || "career"}`;
    }
 
    function getCareerPathways(career) {
        const value = String(career || "").toLowerCase();
        if (/ai|machine learning|ml|artificial intelligence/.test(value)) {
            return [
                ["AI Developer", "Build AI-powered applications and integrate intelligent features."],
                ["Machine Learning Engineer", "Explore model training, evaluation, and deployment workflows."],
                ["Data Scientist", "Use data analysis and experiments to uncover useful insights."],
                ["NLP Engineer", "Work with language technologies, chatbots, and text-based AI."],
                ["Computer Vision Engineer", "Explore systems that interpret images and visual information."]
            ];
        }
        if (/data|analyst|analytics/.test(value)) {
            return [
                ["Data Analyst", "Turn datasets into clear reports and actionable insights."],
                ["Business Intelligence Analyst", "Create dashboards and help teams understand performance."],
                ["Data Engineer", "Build reliable pipelines and data infrastructure."],
                ["Junior Data Scientist", "Explore statistical modelling and predictive analysis."]
            ];
        }
        if (/web|frontend|front-end|backend|back-end|full.?stack/.test(value)) {
            return [
                ["Frontend Developer", "Build accessible, responsive user interfaces."],
                ["Backend Developer", "Create APIs, services, and application logic."],
                ["Full-Stack Developer", "Work across both client-side and server-side development."],
                ["Web Application Developer", "Develop and maintain complete web experiences."]
            ];
        }
        if (/python|software|program|developer|computer science/.test(value)) {
            return [
                ["Junior Software Developer", "Build, test, and maintain software features."],
                ["Python Developer", "Create scripts, services, and automation tools with Python."],
                ["QA / Test Automation Engineer", "Improve software quality through structured testing."],
                ["Application Developer", "Develop practical applications for users and teams."]
            ];
        }
        if (/cyber|security/.test(value)) {
            return [
                ["Cybersecurity Analyst", "Monitor systems and help identify security risks."],
                ["SOC Analyst", "Review alerts and support security incident response."],
                ["Security Tester", "Learn authorised testing methods to identify weaknesses."],
                ["Information Security Associate", "Support security policies and risk management."]
            ];
        }
        if (/cloud|devops/.test(value)) {
            return [
                ["Cloud Support Associate", "Help maintain cloud services and deployments."],
                ["DevOps Associate", "Explore automation and continuous delivery workflows."],
                ["Cloud Engineer", "Design and maintain cloud-based infrastructure."],
                ["Site Reliability Associate", "Support reliability, monitoring, and incident practices."]
            ];
        }
        return [
            [`Junior ${career} Associate`, "Explore entry-level work connected to your selected career goal."],
            [`${career} Trainee`, "Look for supervised opportunities to apply your learning."],
            ["Project / Portfolio Contributor", "Demonstrate your skills through practical projects."],
            ["Internship Candidate", "Explore internships that match your current skills and interests."]
        ];
    }
 
    function renderCareerOpportunities() {
        const section = $("careerOpportunitiesSection");
        const grid = $("careerOpportunitiesGrid");
        if (!section || !grid || !state.analysis) return;
 
        const career = state.analysis.career || "your selected field";
        setText("careerOpportunitiesTitle", `Your ${career} Career Opportunities`);
        setText("careerOpportunitiesIntro", `You have completed your ${career} learning roadmap. Explore these pathways and compare their real-world requirements.`);
        grid.innerHTML = "";
 
        getCareerPathways(career).forEach(([role, description], index) => {
            const card = document.createElement("article");
            card.className = "career-opportunity-card";
            const number = document.createElement("span");
            number.className = "career-opportunity-number";
            number.textContent = String(index + 1).padStart(2, "0");
            const heading = document.createElement("h3");
            heading.textContent = role;
            const copy = document.createElement("p");
            copy.textContent = description;
            const link = document.createElement("a");
            link.href = `https://www.google.com/search?q=${encodeURIComponent(role + " entry level skills jobs")}`;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className = "career-opportunity-link";
            link.textContent = "Explore this role";
            card.append(number, heading, copy, link);
            grid.appendChild(card);
        });
    }
 
    function closeCareerReveal() {
        const overlay = $("careerRevealOverlay");
        if (!overlay) return;
        overlay.classList.add("hidden");
        overlay.setAttribute("aria-hidden", "true");
        document.body.classList.remove("career-reveal-open");
    }
 
    function showCareerReveal(completedCount) {
        const overlay = $("careerRevealOverlay");
        if (!overlay || !state.analysis) return;
 
        // Always display the real completed-topic total, never the HTML default.
        const actualCompletedCount = Number.isFinite(completedCount)
            ? completedCount
            : getTopics().filter((topic) => state.completedTopics.has(topic.id)).length;
 
        setText("careerRevealCompletedCount", actualCompletedCount);
        setText("careerRevealCareer", `Your next chapter: ${state.analysis.career}`);
 
        overlay.classList.remove("hidden");
        overlay.setAttribute("aria-hidden", "false");
        document.body.classList.add("career-reveal-open");
    }
 
    function updateCareerLaunchState(completed, total) {
        const section = $("careerOpportunitiesSection");
        if (!section || !state.analysis) return;
        const isComplete = total > 0 && completed === total;
        section.classList.toggle("hidden", !isComplete);
        if (!isComplete) return;
 
        renderCareerOpportunities();
        const storageKey = getCareerRevealStorageKey();
        let alreadyShown = false;
        try {
            alreadyShown = localStorage.getItem(storageKey) === "shown";
        } catch (error) {
            console.warn("Unable to check career reveal state:", error);
        }
        if (!alreadyShown) {
            try { localStorage.setItem(storageKey, "shown"); }
            catch (error) { console.warn("Unable to save career reveal state:", error); }
            showCareerReveal(completed);
        }
    }
 
    function bindCareerRevealEvents() {
        // The completion screen no longer contains action or sound buttons.
        // Keep the existing backdrop-dismiss behavior for accessibility/usability.
        $("careerRevealOverlay")?.addEventListener("click", (event) => {
            if (event.target === $("careerRevealOverlay")) closeCareerReveal();
        });
    }
 
    // =========================================================
    // INITIALIZE APPLICATION
    // =========================================================
 
    initializeUserProfile();
    bindFeatureCardShortcuts();
    bindEvents();
    bindCareerRevealEvents();
    restoreState();
    renderSkillChips();
 
});
