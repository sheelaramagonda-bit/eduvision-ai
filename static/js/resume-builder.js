/* =========================================================
   EDUVISION AI - RESUME BUILDER
   Complete working JavaScript
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
    ===================================================== */

    const steps = Array.from(
        document.querySelectorAll(".builder-step")
    );

    const sections = Array.from(
        document.querySelectorAll(".builder-form-section")
    );

    const previousButton =
        document.getElementById("previousStepButton");

    const nextButton =
        document.getElementById("nextStepButton");

    const createResumeButton =
        document.getElementById("createResumeButton");

    const completionPercentage =
        document.getElementById("completionPercentage");

    const completionBar =
        document.getElementById("completionBar");

    const profilePhoto =
        document.getElementById("profilePhoto");

    const photoPreview =
        document.getElementById("photoPreview");

    const previewPhoto =
        document.getElementById("previewPhoto");

    const addEducationButton =
        document.getElementById("addEducationButton");

    const addExperienceButton =
        document.getElementById("addExperienceButton");

    const addProjectButton =
        document.getElementById("addProjectButton");

    const downloadPdfButton =
        document.getElementById("downloadPdfButton");

    const downloadWordButton =
        document.getElementById("downloadWordButton");

    const printResumeButton =
        document.getElementById("printResumeButton");

    const saveResumeButton =
        document.getElementById("saveResumeButton");


    /* =====================================================
       STEP MANAGEMENT
    ===================================================== */

    const stepOrder = [
        "personal",
        "career",
        "education",
        "experience",
        "skills",
        "projects",
        "certifications",
        "achievements",
        "languages",
        "links"
    ];

    let currentStep = 0;


    function showStep(index) {

        if (index < 0) {
            index = 0;
        }

        if (index >= stepOrder.length) {
            index = stepOrder.length - 1;
        }

        currentStep = index;

        const currentStepName =
            stepOrder[currentStep];


        /* ---------------------------------------------
           Update sidebar steps
        --------------------------------------------- */

        steps.forEach((step, stepIndex) => {

            const stepName =
                step.dataset.step;

            step.classList.remove(
                "active",
                "completed"
            );

            if (stepIndex === currentStep) {

                step.classList.add("active");

            } else if (stepIndex < currentStep) {

                step.classList.add("completed");
            }

            if (stepName === currentStepName) {

                step.classList.add("active");
            }
        });


        /* ---------------------------------------------
           Update form sections
        --------------------------------------------- */

        sections.forEach(section => {

            section.classList.remove("active");

            if (
                section.id ===
                `${currentStepName}Section`
            ) {

                section.classList.add("active");
            }
        });


        /* ---------------------------------------------
           Previous button
        --------------------------------------------- */

        if (previousButton) {

            previousButton.disabled =
                currentStep === 0;
        }


        /* ---------------------------------------------
           Next button
        --------------------------------------------- */

        if (nextButton) {

            if (currentStep === stepOrder.length - 1) {

                nextButton.innerHTML =
                    '<i class="fa-solid fa-check"></i> Finish';

            } else {

                nextButton.innerHTML =
                    'Next <i class="fa-solid fa-arrow-right"></i>';
            }
        }


        updateProgress();
        updatePreview();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }


    /* =====================================================
       SIDEBAR STEP CLICK
    ===================================================== */

    steps.forEach((step, index) => {

        step.addEventListener("click", () => {

            showStep(index);
        });
    });


    /* =====================================================
       NEXT
    ===================================================== */

    if (nextButton) {

        nextButton.addEventListener("click", () => {

            if (currentStep < stepOrder.length - 1) {

                showStep(currentStep + 1);

            } else {

                createResume();
            }
        });
    }


    /* =====================================================
       PREVIOUS
    ===================================================== */

    if (previousButton) {

        previousButton.addEventListener("click", () => {

            if (currentStep > 0) {

                showStep(currentStep - 1);
            }
        });
    }


    /* =====================================================
       HELPERS
    ===================================================== */

    function getValue(id) {

        const element =
            document.getElementById(id);

        if (!element) {
            return "";
        }

        return element.value.trim();
    }


    function escapeHTML(value) {

        if (value === null || value === undefined) {
            return "";
        }

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    function formatMultiline(value) {

        return escapeHTML(value)
            .replace(/\n/g, "<br>");
    }


    function splitItems(value) {

        if (!value) {
            return [];
        }

        return value
            .split(/[,;\n]+/)
            .map(item => item.trim())
            .filter(Boolean);
    }


    /* =====================================================
       PROGRESS
    ===================================================== */

    function updateProgress() {

        let completed = 0;

        const personalFields = [
            "fullName",
            "email",
            "phone",
            "location"
        ];

        const careerFields = [
            "jobTitle",
            "careerObjective"
        ];

        const educationExists =
            Array.from(
                document.querySelectorAll(
                    "#educationContainer .repeatable-card"
                )
            ).some(card => {

                return (
                    card.querySelector(".education-degree")?.value.trim() ||
                    card.querySelector(".education-institution")?.value.trim()
                );
            });

        const experienceExists =
            Array.from(
                document.querySelectorAll(
                    "#experienceContainer .repeatable-card"
                )
            ).some(card => {

                return (
                    card.querySelector(".experience-title")?.value.trim() ||
                    card.querySelector(".experience-company")?.value.trim() ||
                    card.querySelector(".experience-description")?.value.trim()
                );
            });

        const projectsExists =
            Array.from(
                document.querySelectorAll(
                    "#projectsContainer .repeatable-card"
                )
            ).some(card => {

                return (
                    card.querySelector(".project-name")?.value.trim() ||
                    card.querySelector(".project-description")?.value.trim()
                );
            });


        if (
            personalFields.some(id => getValue(id))
        ) {
            completed++;
        }

        if (
            careerFields.some(id => getValue(id))
        ) {
            completed++;
        }

        if (educationExists) {
            completed++;
        }

        if (experienceExists) {
            completed++;
        }

        if (
            getValue("technicalSkills") ||
            getValue("softSkills")
        ) {
            completed++;
        }

        if (projectsExists) {
            completed++;
        }

        if (getValue("certifications")) {
            completed++;
        }

        if (getValue("achievements")) {
            completed++;
        }

        if (getValue("languages")) {
            completed++;
        }

        if (
            getValue("linkedin") ||
            getValue("github") ||
            getValue("portfolio") ||
            getValue("linkedinFinal") ||
            getValue("githubFinal") ||
            getValue("portfolioFinal")
        ) {
            completed++;
        }


        const percentage =
            Math.round(
                (completed / stepOrder.length) * 100
            );


        if (completionPercentage) {

            completionPercentage.textContent =
                `${percentage}%`;
        }


        if (completionBar) {

            completionBar.style.width =
                `${percentage}%`;
        }
    }


    /* =====================================================
       PROFILE PHOTO
    ===================================================== */

    if (profilePhoto) {

        profilePhoto.addEventListener("change", event => {

            const file =
                event.target.files?.[0];

            if (!file) {
                return;
            }

            if (!file.type.startsWith("image/")) {
                return;
            }

            const reader =
                new FileReader();

            reader.onload = event => {

                const imageURL =
                    event.target.result;

                if (photoPreview) {

                    photoPreview.innerHTML =
                        `<img src="${imageURL}" alt="Profile Photo">`;
                }

                if (previewPhoto) {

                    previewPhoto.innerHTML =
                        `<img src="${imageURL}" alt="Profile Photo">`;
                }
            };

            reader.readAsDataURL(file);
        });
    }


    /* =====================================================
       EDUCATION
    ===================================================== */

    if (addEducationButton) {

        addEducationButton.addEventListener(
            "click",
            () => {

                const container =
                    document.getElementById(
                        "educationContainer"
                    );

                if (!container) {
                    return;
                }

                const card =
                    document.createElement("div");

                card.className =
                    "repeatable-card";

                card.innerHTML = `
                    <div class="form-grid">

                        <div class="form-group full-width">
                            <label>
                                Degree / Course
                            </label>

                            <input
                                type="text"
                                class="education-degree"
                                placeholder="B.Tech in Computer Science"
                            >
                        </div>

                        <div class="form-group">
                            <label>
                                Institution
                            </label>

                            <input
                                type="text"
                                class="education-institution"
                                placeholder="College / University"
                            >
                        </div>

                        <div class="form-group">
                            <label>
                                Graduation Year
                            </label>

                            <input
                                type="text"
                                class="education-year"
                                placeholder="2024"
                            >
                        </div>

                        <div class="form-group">
                            <label>
                                CGPA / Percentage
                            </label>

                            <input
                                type="text"
                                class="education-grade"
                                placeholder="8.5 CGPA"
                            >
                        </div>

                    </div>

                    <button
                        type="button"
                        class="remove-entry-button"
                    >
                        <i class="fa-solid fa-trash"></i>
                        Remove
                    </button>
                `;

                container.appendChild(card);

                attachDynamicListeners(card);

                updateProgress();
                updatePreview();
            }
        );
    }


    /* =====================================================
       EXPERIENCE
    ===================================================== */

    if (addExperienceButton) {

        addExperienceButton.addEventListener(
            "click",
            () => {

                const container =
                    document.getElementById(
                        "experienceContainer"
                    );

                if (!container) {
                    return;
                }

                const card =
                    document.createElement("div");

                card.className =
                    "repeatable-card";

                card.innerHTML = `
                    <div class="form-grid">

                        <div class="form-group">
                            <label>
                                Job Title
                            </label>

                            <input
                                type="text"
                                class="experience-title"
                                placeholder="Software Developer Intern"
                            >
                        </div>

                        <div class="form-group">
                            <label>
                                Company
                            </label>

                            <input
                                type="text"
                                class="experience-company"
                                placeholder="Company Name"
                            >
                        </div>

                        <div class="form-group">
                            <label>
                                Start Date
                            </label>

                            <input
                                type="text"
                                class="experience-start"
                                placeholder="June 2023"
                            >
                        </div>

                        <div class="form-group">
                            <label>
                                End Date
                            </label>

                            <input
                                type="text"
                                class="experience-end"
                                placeholder="August 2023"
                            >
                        </div>

                        <div class="form-group full-width">
                            <label>
                                Responsibilities / Achievements
                            </label>

                            <textarea
                                class="experience-description"
                                rows="6"
                                placeholder="Describe your responsibilities and achievements..."
                            ></textarea>
                        </div>

                    </div>

                    <button
                        type="button"
                        class="remove-entry-button"
                    >
                        <i class="fa-solid fa-trash"></i>
                        Remove
                    </button>
                `;

                container.appendChild(card);

                attachDynamicListeners(card);

                updateProgress();
                updatePreview();
            }
        );
    }


    /* =====================================================
       PROJECTS
    ===================================================== */

    if (addProjectButton) {

        addProjectButton.addEventListener(
            "click",
            () => {

                const container =
                    document.getElementById(
                        "projectsContainer"
                    );

                if (!container) {
                    return;
                }

                const card =
                    document.createElement("div");

                card.className =
                    "repeatable-card";

                card.innerHTML = `
                    <div class="form-grid">

                        <div class="form-group full-width">
                            <label>
                                Project Name
                            </label>

                            <input
                                type="text"
                                class="project-name"
                                placeholder="Project Name"
                            >
                        </div>

                        <div class="form-group full-width">
                            <label>
                                Technologies Used
                            </label>

                            <input
                                type="text"
                                class="project-technologies"
                                placeholder="Python, Flask, SQLite..."
                            >
                        </div>

                        <div class="form-group full-width">
                            <label>
                                Project Description
                            </label>

                            <textarea
                                class="project-description"
                                rows="6"
                                placeholder="Describe what you built and what problem it solves..."
                            ></textarea>
                        </div>

                        <div class="form-group full-width">
                            <label>
                                Project Link
                            </label>

                            <input
                                type="url"
                                class="project-link"
                                placeholder="https://github.com/..."
                            >
                        </div>

                    </div>

                    <button
                        type="button"
                        class="remove-entry-button"
                    >
                        <i class="fa-solid fa-trash"></i>
                        Remove
                    </button>
                `;

                container.appendChild(card);

                attachDynamicListeners(card);

                updateProgress();
                updatePreview();
            }
        );
    }


    /* =====================================================
       REMOVE DYNAMIC ENTRY
    ===================================================== */

    function attachDynamicListeners(card) {

        const fields =
            card.querySelectorAll(
                "input, textarea"
            );

        fields.forEach(field => {

            field.addEventListener(
                "input",
                () => {

                    updateProgress();
                    updatePreview();
                }
            );

            field.addEventListener(
                "change",
                () => {

                    updateProgress();
                    updatePreview();
                }
            );
        });


        const removeButton =
            card.querySelector(
                ".remove-entry-button"
            );

        if (removeButton) {

            removeButton.addEventListener(
                "click",
                () => {

                    card.remove();

                    updateProgress();
                    updatePreview();
                }
            );
        }
    }


    /* =====================================================
       COLLECT EDUCATION
    ===================================================== */

    function collectEducation() {

        const cards =
            document.querySelectorAll(
                "#educationContainer .repeatable-card"
            );

        return Array.from(cards)
            .map(card => {

                return {

                    degree:
                        card.querySelector(
                            ".education-degree"
                        )?.value.trim() || "",

                    institution:
                        card.querySelector(
                            ".education-institution"
                        )?.value.trim() || "",

                    year:
                        card.querySelector(
                            ".education-year"
                        )?.value.trim() || "",

                    grade:
                        card.querySelector(
                            ".education-grade"
                        )?.value.trim() || ""
                };
            })
            .filter(item =>
                item.degree ||
                item.institution ||
                item.year ||
                item.grade
            );
    }


    /* =====================================================
       COLLECT EXPERIENCE
    ===================================================== */

    function collectExperience() {

        const cards =
            document.querySelectorAll(
                "#experienceContainer .repeatable-card"
            );

        return Array.from(cards)
            .map(card => {

                return {

                    title:
                        card.querySelector(
                            ".experience-title"
                        )?.value.trim() || "",

                    company:
                        card.querySelector(
                            ".experience-company"
                        )?.value.trim() || "",

                    start:
                        card.querySelector(
                            ".experience-start"
                        )?.value.trim() || "",

                    end:
                        card.querySelector(
                            ".experience-end"
                        )?.value.trim() || "",

                    description:
                        card.querySelector(
                            ".experience-description"
                        )?.value.trim() || ""
                };
            })
            .filter(item =>
                item.title ||
                item.company ||
                item.description
            );
    }


    /* =====================================================
       COLLECT PROJECTS
    ===================================================== */

    function collectProjects() {

        const cards =
            document.querySelectorAll(
                "#projectsContainer .repeatable-card"
            );

        return Array.from(cards)
            .map(card => {

                return {

                    name:
                        card.querySelector(
                            ".project-name"
                        )?.value.trim() || "",

                    technologies:
                        card.querySelector(
                            ".project-technologies"
                        )?.value.trim() || "",

                    description:
                        card.querySelector(
                            ".project-description"
                        )?.value.trim() || "",

                    link:
                        card.querySelector(
                            ".project-link"
                        )?.value.trim() || ""
                };
            })
            .filter(item =>
                item.name ||
                item.technologies ||
                item.description ||
                item.link
            );
    }


    /* =====================================================
       LIVE PREVIEW
    ===================================================== */

    function updatePreview() {

        updatePersonalPreview();
        updateSkillsPreview();
        updateEducationPreview();
        updateExperiencePreview();
        updateProjectsPreview();
        updateTextPreview();
        updateLinksPreview();

        updateProgress();
    }


    /* =====================================================
       PERSONAL PREVIEW
    ===================================================== */

    function updatePersonalPreview() {

        const name =
            getValue("fullName");

        const jobTitle =
            getValue("jobTitle");

        const email =
            getValue("email");

        const phone =
            getValue("phone");

        const location =
            getValue("location");


        const previewName =
            document.getElementById(
                "previewName"
            );

        const previewJobTitle =
            document.getElementById(
                "previewJobTitle"
            );

        const previewEmail =
            document.getElementById(
                "previewEmail"
            );

        const previewPhone =
            document.getElementById(
                "previewPhone"
            );

        const previewLocation =
            document.getElementById(
                "previewLocation"
            );


        if (previewName) {

            previewName.innerHTML =
                name
                    ? escapeHTML(name)
                    : "Your Name";
        }


        if (previewJobTitle) {

            previewJobTitle.innerHTML =
                jobTitle
                    ? escapeHTML(jobTitle)
                    : "Professional Title";
        }


        if (previewEmail) {

            previewEmail.innerHTML = `
                <i class="fa-solid fa-envelope"></i>
                ${email
                    ? escapeHTML(email)
                    : "your@email.com"}
            `;
        }


        if (previewPhone) {

            previewPhone.innerHTML = `
                <i class="fa-solid fa-phone"></i>
                ${phone
                    ? escapeHTML(phone)
                    : "+91 XXXXX XXXXX"}
            `;
        }


        if (previewLocation) {

            previewLocation.innerHTML = `
                <i class="fa-solid fa-location-dot"></i>
                ${location
                    ? escapeHTML(location)
                    : "Your Location"}
            `;
        }
    }


    /* =====================================================
       SKILLS PREVIEW
    ===================================================== */

    function updateSkillsPreview() {

        const container =
            document.getElementById(
                "previewSkills"
            );

        if (!container) {
            return;
        }

        const technicalSkills =
            splitItems(
                getValue("technicalSkills")
            );

        const softSkills =
            splitItems(
                getValue("softSkills")
            );

        const skills = [
            ...technicalSkills,
            ...softSkills
        ];


        if (skills.length === 0) {

            container.innerHTML = `
                <span>Python</span>
                <span>JavaScript</span>
                <span>HTML</span>
                <span>CSS</span>
                <span>SQL</span>
            `;

            return;
        }


        container.innerHTML =
            skills
                .map(skill =>
                    `<span>${escapeHTML(skill)}</span>`
                )
                .join("");
    }


    /* =====================================================
       EDUCATION PREVIEW
    ===================================================== */

    function updateEducationPreview() {

        const container =
            document.getElementById(
                "previewEducation"
            );

        if (!container) {
            return;
        }

        const education =
            collectEducation();


        if (education.length === 0) {

            container.innerHTML = `
                <div class="preview-entry">

                    <div>
                        <strong>
                            Your Degree
                        </strong>

                        <span>
                            Your Institution
                        </span>
                    </div>

                    <small>
                        2024
                    </small>

                </div>
            `;

            return;
        }


        container.innerHTML =
            education
                .map(item => {

                    const leftSide = `
                        <div>
                            <strong>
                                ${escapeHTML(
                                    item.degree ||
                                    "Degree / Course"
                                )}
                            </strong>

                            <span>
                                ${escapeHTML(
                                    item.institution ||
                                    "Institution"
                                )}
                            </span>

                            ${
                                item.grade
                                    ? `<small class="education-grade-preview">
                                        ${escapeHTML(item.grade)}
                                       </small>`
                                    : ""
                            }
                        </div>
                    `;

                    const year =
                        item.year ||
                        "";

                    return `
                        <div class="preview-entry">

                            ${leftSide}

                            <small>
                                ${escapeHTML(year)}
                            </small>

                        </div>
                    `;
                })
                .join("");
    }


    /* =====================================================
       EXPERIENCE PREVIEW
    ===================================================== */

    function updateExperiencePreview() {

        const container =
            document.getElementById(
                "previewExperience"
            );

        if (!container) {
            return;
        }

        const experience =
            collectExperience();


        if (experience.length === 0) {

            container.innerHTML = `
                <div class="preview-entry">

                    <div>

                        <strong>
                            Your Experience
                        </strong>

                        <span>
                            Company Name
                        </span>

                    </div>

                    <small>
                        2023 – Present
                    </small>

                </div>

                <p>
                    Your professional experience
                    will appear here.
                </p>
            `;

            return;
        }


        container.innerHTML =
            experience
                .map(item => {

                    const dates =
                        [
                            item.start,
                            item.end
                        ]
                        .filter(Boolean)
                        .join(" – ") ||
                        "Present";


                    return `
                        <div class="preview-entry">

                            <div>

                                <strong>
                                    ${escapeHTML(
                                        item.title ||
                                        "Job Title"
                                    )}
                                </strong>

                                <span>
                                    ${escapeHTML(
                                        item.company ||
                                        "Company Name"
                                    )}
                                </span>

                            </div>

                            <small>
                                ${escapeHTML(dates)}
                            </small>

                        </div>

                        ${
                            item.description
                                ? `<p>
                                    ${formatMultiline(
                                        item.description
                                    )}
                                   </p>`
                                : ""
                        }
                    `;
                })
                .join("");
    }


    /* =====================================================
       PROJECTS PREVIEW
    ===================================================== */

    function updateProjectsPreview() {

        const container =
            document.getElementById(
                "previewProjects"
            );

        if (!container) {
            return;
        }

        const projects =
            collectProjects();


        if (projects.length === 0) {

            container.innerHTML = `
                <div class="preview-project">

                    <strong>
                        Your Project
                    </strong>

                    <span>
                        Technologies used
                    </span>

                    <p>
                        Your project description
                        will appear here.
                    </p>

                </div>
            `;

            return;
        }


        container.innerHTML =
            projects
                .map(project => {

                    return `
                        <div class="preview-project">

                            <strong>
                                ${escapeHTML(
                                    project.name ||
                                    "Project Name"
                                )}
                            </strong>

                            ${
                                project.technologies
                                    ? `<span>
                                        ${escapeHTML(
                                            project.technologies
                                        )}
                                       </span>`
                                    : ""
                            }

                            ${
                                project.description
                                    ? `<p>
                                        ${formatMultiline(
                                            project.description
                                        )}
                                       </p>`
                                    : ""
                            }

                            ${
                                project.link
                                    ? `<a
                                        href="${escapeHTML(
                                            project.link
                                        )}"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                       >
                                        View Project
                                       </a>`
                                    : ""
                            }

                        </div>
                    `;
                })
                .join("");
    }


    /* =====================================================
       TEXT SECTIONS
    ===================================================== */

    function updateTextPreview() {

        const summary =
            document.getElementById(
                "previewSummary"
            );

        const certifications =
            document.getElementById(
                "previewCertifications"
            );

        const achievements =
            document.getElementById(
                "previewAchievements"
            );

        const languages =
            document.getElementById(
                "previewLanguages"
            );


        if (summary) {

            const value =
                getValue("careerObjective");

            summary.innerHTML =
                value
                    ? formatMultiline(value)
                    : "Your professional summary will appear here after you create your resume.";
        }


        if (certifications) {

            const value =
                getValue("certifications");

            certifications.innerHTML =
                value
                    ? formatMultiline(value)
                    : "Your certifications will appear here.";
        }


        if (achievements) {

            const value =
                getValue("achievements");

            achievements.innerHTML =
                value
                    ? formatMultiline(value)
                    : "Your achievements will appear here.";
        }


        if (languages) {

            const value =
                getValue("languages");

            languages.innerHTML =
                value
                    ? formatMultiline(value)
                    : "Your languages will appear here.";
        }
    }


    /* =====================================================
       LINKS PREVIEW
    ===================================================== */

    function updateLinksPreview() {

        const linkedin =
            getValue("linkedinFinal") ||
            getValue("linkedin");

        const github =
            getValue("githubFinal") ||
            getValue("github");

        const portfolio =
            getValue("portfolioFinal") ||
            getValue("portfolio");


        const linkedinElement =
            document.getElementById(
                "previewLinkedin"
            );

        const githubElement =
            document.getElementById(
                "previewGithub"
            );

        const portfolioElement =
            document.getElementById(
                "previewPortfolio"
            );


        if (linkedinElement) {

            linkedinElement.style.display =
                linkedin
                    ? "inline-flex"
                    : "none";

            if (linkedin) {

                linkedinElement.innerHTML = `
                    <i class="fa-brands fa-linkedin"></i>
                    LinkedIn
                `;

                linkedinElement.onclick = () => {

                    window.open(
                        linkedin,
                        "_blank"
                    );
                };
            }
        }


        if (githubElement) {

            githubElement.style.display =
                github
                    ? "inline-flex"
                    : "none";

            if (github) {

                githubElement.innerHTML = `
                    <i class="fa-brands fa-github"></i>
                    GitHub
                `;

                githubElement.onclick = () => {

                    window.open(
                        github,
                        "_blank"
                    );
                };
            }
        }


        if (portfolioElement) {

            portfolioElement.style.display =
                portfolio
                    ? "inline-flex"
                    : "none";

            if (portfolio) {

                portfolioElement.innerHTML = `
                    <i class="fa-solid fa-globe"></i>
                    Portfolio
                `;

                portfolioElement.onclick = () => {

                    window.open(
                        portfolio,
                        "_blank"
                    );
                };
            }
        }
    }


    /* =====================================================
       INPUT LISTENERS
    ===================================================== */

    const allInputs =
        document.querySelectorAll(
            "input:not([type='file']), textarea"
        );

    allInputs.forEach(input => {

        input.addEventListener(
            "input",
            () => {

                updateProgress();
                updatePreview();
            }
        );

        input.addEventListener(
            "change",
            () => {

                updateProgress();
                updatePreview();
            }
        );
    });


    /* =====================================================
       CREATE RESUME
    ===================================================== */

    function createResume() {

        updatePreview();
        updateProgress();

        const fullName =
            getValue("fullName");


        if (!fullName) {

            alert(
                "Please enter your Full Name before creating your resume."
            );

            showStep(0);

            const nameInput =
                document.getElementById(
                    "fullName"
                );

            if (nameInput) {
                nameInput.focus();
            }

            return;
        }


        if (createResumeButton) {

            const originalHTML =
                createResumeButton.innerHTML;

            createResumeButton.innerHTML = `
                <i class="fa-solid fa-check"></i>
                Resume Created
            `;

            createResumeButton.classList.add(
                "resume-created"
            );


            setTimeout(() => {

                createResumeButton.innerHTML =
                    originalHTML;

                createResumeButton.classList.remove(
                    "resume-created"
                );

            }, 3000);
        }


        const documentElement =
            document.getElementById(
                "resumeDocument"
            );

        if (documentElement) {

            documentElement.classList.add(
                "resume-generated"
            );

            setTimeout(() => {

                documentElement.classList.remove(
                    "resume-generated"
                );

            }, 1200);
        }
    }


    if (createResumeButton) {

        createResumeButton.addEventListener(
            "click",
            createResume
        );
    }


    /* =====================================================
       EXPORT HELPERS
    ===================================================== */

    function safeFileName(value) {

        return (
            String(value || "EduVision-Resume")
                .trim()
                .replace(/[^a-z0-9]+/gi, "_")
                .replace(/^_+|_+$/g, "") ||
            "EduVision-Resume"
        );
    }


    function getResumeForExport() {

        updatePreview();

        const resume =
            document.getElementById(
                "resumeDocument"
            );

        if (!resume) {

            alert(
                "Please create your resume first."
            );

            return null;
        }

        return resume;
    }


    function loadExternalScript(src, globalName) {

        return new Promise((resolve, reject) => {

            if (window[globalName]) {
                resolve(window[globalName]);
                return;
            }

            const existingScript =
                document.querySelector(
                    `script[data-resume-library="${globalName}"]`
                );

            if (existingScript) {

                existingScript.addEventListener(
                    "load",
                    () => resolve(window[globalName])
                );

                existingScript.addEventListener(
                    "error",
                    () => reject(
                        new Error(
                            `Could not load ${globalName}.`
                        )
                    )
                );

                return;
            }

            const script =
                document.createElement("script");

            script.src = src;
            script.async = true;
            script.dataset.resumeLibrary = globalName;

            script.onload = () => {

                if (window[globalName]) {
                    resolve(window[globalName]);
                } else {
                    reject(
                        new Error(
                            `${globalName} loaded but was not available.`
                        )
                    );
                }
            };

            script.onerror = () => {

                reject(
                    new Error(
                        `Could not load ${globalName}.`
                    )
                );
            };

            document.head.appendChild(script);
        });
    }


    async function loadPdfLibraries() {

        await loadExternalScript(
            "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
            "html2canvas"
        );

        await loadExternalScript(
            "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
            "jspdf"
        );

        return {
            html2canvas: window.html2canvas,
            jsPDF: window.jspdf?.jsPDF
        };
    }


    function setButtonLoading(button, text) {

        if (!button) {
            return () => {};
        }

        const originalHTML =
            button.innerHTML;

        button.disabled = true;

        button.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            <span>${escapeHTML(text)}</span>
        `;

        return () => {

            button.disabled = false;
            button.innerHTML = originalHTML;
        };
    }


    function buildExportStyles() {

        const styles = [];

        document
            .querySelectorAll(
                'link[rel="stylesheet"], style'
            )
            .forEach(node => {

                if (node.tagName.toLowerCase() === "link") {

                    styles.push(
                        `<link rel="stylesheet" href="${node.href}">`
                    );

                } else {

                    styles.push(
                        `<style>${node.textContent}</style>`
                    );
                }
            });

        return styles.join("\n");
    }


    function openPrintWindow(resume, title) {

        return new Promise((resolve, reject) => {

            const printWindow =
                window.open(
                    "",
                    "_blank",
                    "width=1000,height=900"
                );

            if (!printWindow) {

                reject(
                    new Error(
                        "Please allow pop-ups for EduVision Resume Builder."
                    )
                );

                return;
            }

            const exportStyles =
                buildExportStyles();

            printWindow.document.open();

            printWindow.document.write(`
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>${escapeHTML(title)}</title>
                    ${exportStyles}
                    <style>
                        @page {
                            size: A4;
                            margin: 0;
                        }

                        html,
                        body {
                            margin: 0 !important;
                            padding: 0 !important;
                            background: white !important;
                        }

                        body {
                            display: flex;
                            justify-content: center;
                            align-items: flex-start;
                        }

                        .resume-document {
                            width: 210mm !important;
                            min-height: 297mm !important;
                            margin: 0 !important;
                            box-shadow: none !important;
                            transform: none !important;
                        }
                    </style>
                </head>
                <body>
                    ${resume.outerHTML}
                </body>
                </html>
            `);

            printWindow.document.close();

            const finish = () => resolve(printWindow);

            if (printWindow.document.readyState === "complete") {
                setTimeout(finish, 350);
            } else {
                printWindow.onload = () => {
                    setTimeout(finish, 350);
                };
            }
        });
    }


    /* =====================================================
       DOWNLOAD PDF
    ===================================================== */

    if (downloadPdfButton) {

        downloadPdfButton.addEventListener(
            "click",
            async () => {

                const resume =
                    getResumeForExport();

                if (!resume) {
                    return;
                }

                const fullName =
                    getValue("fullName") ||
                    "EduVision-Resume";

                const restoreButton =
                    setButtonLoading(
                        downloadPdfButton,
                        "Preparing PDF"
                    );

                try {

                    const libraries =
                        await loadPdfLibraries();

                    if (
                        !libraries.html2canvas ||
                        !libraries.jsPDF
                    ) {
                        throw new Error(
                            "PDF libraries are unavailable."
                        );
                    }

                    const canvas =
                        await libraries.html2canvas(
                            resume,
                            {
                                scale: 2,
                                useCORS: true,
                                allowTaint: true,
                                backgroundColor: "#ffffff",
                                logging: false,
                                imageTimeout: 15000
                            }
                        );

                    const {
                        jsPDF
                    } = window.jspdf;

                    const pdf =
                        new jsPDF({
                            orientation: "portrait",
                            unit: "mm",
                            format: "a4",
                            compress: true
                        });

                    const pageWidth =
                        pdf.internal.pageSize.getWidth();

                    const pageHeight =
                        pdf.internal.pageSize.getHeight();

                    const imageWidth =
                        pageWidth;

                    const pagePixelHeight =
                        Math.floor(
                            canvas.width *
                            pageHeight /
                            pageWidth
                        );

                    let sourceY = 0;
                    let pageNumber = 0;

                    while (
                        sourceY < canvas.height
                    ) {

                        const sliceHeight =
                            Math.min(
                                pagePixelHeight,
                                canvas.height - sourceY
                            );

                        const pageCanvas =
                            document.createElement("canvas");

                        pageCanvas.width =
                            canvas.width;

                        pageCanvas.height =
                            sliceHeight;

                        const context =
                            pageCanvas.getContext("2d");

                        context.fillStyle =
                            "#ffffff";

                        context.fillRect(
                            0,
                            0,
                            pageCanvas.width,
                            pageCanvas.height
                        );

                        context.drawImage(
                            canvas,
                            0,
                            sourceY,
                            canvas.width,
                            sliceHeight,
                            0,
                            0,
                            canvas.width,
                            sliceHeight
                        );

                        const pageImage =
                            pageCanvas.toDataURL(
                                "image/jpeg",
                                0.95
                            );

                        const currentPageHeight =
                            sliceHeight *
                            imageWidth /
                            canvas.width;

                        if (pageNumber > 0) {
                            pdf.addPage();
                        }

                        pdf.addImage(
                            pageImage,
                            "JPEG",
                            0,
                            0,
                            imageWidth,
                            currentPageHeight,
                            undefined,
                            "FAST"
                        );

                        sourceY += sliceHeight;
                        pageNumber += 1;
                    }

                    pdf.save(
                        `${safeFileName(fullName)}_Resume.pdf`
                    );

                } catch (error) {

                    console.error(
                        "EduVision Resume PDF export failed:",
                        error
                    );

                    alert(
                        "PDF download could not be completed. Please check your internet connection and try again."
                    );

                } finally {

                    restoreButton();
                }
            }
        );
    }


    /* =====================================================
       WORD DOWNLOAD
    ===================================================== */

    if (downloadWordButton) {

        downloadWordButton.addEventListener(
            "click",
            () => {

                const resume =
                    getResumeForExport();

                if (!resume) {
                    return;
                }

                const fullName =
                    getValue("fullName") ||
                    "EduVision-Resume";

                const wordDocument = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <title>${escapeHTML(fullName)}</title>
                        ${buildExportStyles()}
                        <style>
                            @page {
                                size: A4;
                                margin: 0;
                            }

                            html,
                            body {
                                margin: 0;
                                padding: 0;
                                background: white;
                            }

                            .resume-document {
                                width: 210mm !important;
                                min-height: 297mm !important;
                                margin: 0 auto !important;
                                box-shadow: none !important;
                                transform: none !important;
                            }
                        </style>
                    </head>
                    <body>
                        ${resume.outerHTML}
                    </body>
                    </html>
                `;

                const blob =
                    new Blob(
                        [wordDocument],
                        {
                            type:
                                "application/msword"
                        }
                    );

                const url =
                    URL.createObjectURL(blob);

                const link =
                    document.createElement("a");

                link.href = url;

                link.download =
                    `${safeFileName(fullName)}_Resume.doc`;

                link.style.display = "none";

                document.body.appendChild(link);

                link.click();

                setTimeout(() => {

                    link.remove();
                    URL.revokeObjectURL(url);

                }, 1000);
            }
        );
    }

    /* =====================================================
       PRINT
       -----------------------------------------------------
       Uses a hidden iframe instead of opening a new window.
       This keeps the Resume Builder page active after the
       print dialog is closed.
    ===================================================== */

    if (printResumeButton) {

        printResumeButton.addEventListener(
            "click",
            () => {

                updatePreview();

                const resume =
                    document.getElementById(
                        "resumeDocument"
                    );

                if (!resume) {
                    return;
                }


                const printFrame =
                    document.createElement("iframe");

                printFrame.setAttribute(
                    "aria-hidden",
                    "true"
                );

                printFrame.style.position = "fixed";
                printFrame.style.right = "0";
                printFrame.style.bottom = "0";
                printFrame.style.width = "0";
                printFrame.style.height = "0";
                printFrame.style.border = "0";
                printFrame.style.visibility = "hidden";


                document.body.appendChild(
                    printFrame
                );


                const frameDocument =
                    printFrame.contentWindow.document;


                frameDocument.open();


                frameDocument.write(`
                    <!DOCTYPE html>

                    <html>

                    <head>

                        <meta charset="UTF-8">

                        <title>
                            Resume
                        </title>

                        <style>

                            @page {
                                size: A4;
                                margin: 0;
                            }

                            * {
                                box-sizing: border-box;
                            }

                            html,
                            body {
                                margin: 0;
                                padding: 0;
                                background: #ffffff;
                            }

                            body {
                                font-family:
                                    Arial,
                                    Helvetica,
                                    sans-serif;
                            }

                            .resume-document {
                                width: 210mm;
                                min-height: 297mm;
                                margin: 0 auto;
                                background: #ffffff;
                                color: #202a3c;
                            }

                            img {
                                max-width: 100%;
                            }

                            @media print {

                                html,
                                body {
                                    width: 210mm;
                                    min-height: 297mm;
                                    overflow: visible;
                                }

                            }

                        </style>

                    </head>

                    <body>

                        ${resume.outerHTML}

                    </body>

                    </html>
                `);


                frameDocument.close();


                const cleanup = () => {

                    setTimeout(() => {

                        if (
                            printFrame.parentNode
                        ) {

                            printFrame.parentNode.removeChild(
                                printFrame
                            );
                        }


                        window.focus();

                    }, 300);
                };


                printFrame.onload = () => {

                    setTimeout(() => {

                        try {

                            printFrame.contentWindow.focus();

                            printFrame.contentWindow.print();

                        } finally {

                            cleanup();

                        }

                    }, 400);
                };


                /*
                   Fallback in case iframe.onload
                   does not fire in the browser.
                */

                setTimeout(() => {

                    if (
                        document.body.contains(
                            printFrame
                        )
                    ) {

                        try {

                            printFrame.contentWindow.focus();

                            printFrame.contentWindow.print();

                        } finally {

                            cleanup();

                        }

                    }

                }, 1200);

            }
        );

    }

    /* =====================================================
       SAVE RESUME
    ===================================================== */

    if (saveResumeButton) {

        saveResumeButton.addEventListener(
            "click",
            () => {

                try {

                    const data = {

                        fullName:
                            getValue("fullName"),

                        email:
                            getValue("email"),

                        phone:
                            getValue("phone"),

                        location:
                            getValue("location"),

                        jobTitle:
                            getValue("jobTitle"),

                        careerObjective:
                            getValue("careerObjective"),

                        technicalSkills:
                            getValue("technicalSkills"),

                        softSkills:
                            getValue("softSkills"),

                        certifications:
                            getValue("certifications"),

                        achievements:
                            getValue("achievements"),

                        languages:
                            getValue("languages"),

                        linkedin:
                            getValue("linkedinFinal") ||
                            getValue("linkedin"),

                        github:
                            getValue("githubFinal") ||
                            getValue("github"),

                        portfolio:
                            getValue("portfolioFinal") ||
                            getValue("portfolio"),

                        education:
                            collectEducation(),

                        experience:
                            collectExperience(),

                        projects:
                            collectProjects(),

                        savedAt:
                            new Date().toISOString()
                    };

                    localStorage.setItem(
                        "eduvision_resume_data",
                        JSON.stringify(data)
                    );

                    const originalHTML =
                        saveResumeButton.innerHTML;

                    saveResumeButton.innerHTML = `
                        <i class="fa-solid fa-check"></i>
                        <span>Saved</span>
                    `;

                    setTimeout(() => {

                        saveResumeButton.innerHTML =
                            originalHTML;

                    }, 2500);

                } catch (error) {

                    console.error(
                        "EduVision Resume save failed:",
                        error
                    );

                    alert(
                        "Resume could not be saved in this browser."
                    );
                }
            }
        );
    }


    /* =====================================================
       LOAD SAVED RESUME
    ===================================================== */

    function loadSavedResume() {

        const saved =
            localStorage.getItem(
                "eduvision_resume_data"
            );

        if (!saved) {
            return;
        }


        try {

            const data =
                JSON.parse(saved);


            setValue(
                "fullName",
                data.fullName
            );

            setValue(
                "email",
                data.email
            );

            setValue(
                "phone",
                data.phone
            );

            setValue(
                "location",
                data.location
            );

            setValue(
                "jobTitle",
                data.jobTitle
            );

            setValue(
                "careerObjective",
                data.careerObjective
            );

            setValue(
                "technicalSkills",
                data.technicalSkills
            );

            setValue(
                "softSkills",
                data.softSkills
            );

            setValue(
                "certifications",
                data.certifications
            );

            setValue(
                "achievements",
                data.achievements
            );

            setValue(
                "languages",
                data.languages
            );


            setValue(
                "linkedinFinal",
                data.linkedin
            );

            setValue(
                "githubFinal",
                data.github
            );

            setValue(
                "portfolioFinal",
                data.portfolio
            );


            restoreEducation(
                data.education || []
            );

            restoreExperience(
                data.experience || []
            );

            restoreProjects(
                data.projects || []
            );


            updatePreview();
            updateProgress();

        } catch (error) {

            console.warn(
                "EduVision Resume: Could not load saved data.",
                error
            );
        }
    }


    /* =====================================================
       SET VALUE
    ===================================================== */

    function setValue(id, value) {

        const element =
            document.getElementById(id);

        if (!element) {
            return;
        }

        element.value =
            value || "";
    }


    /* =====================================================
       RESTORE EDUCATION
    ===================================================== */

    function restoreEducation(items) {

        if (!items.length) {
            return;
        }

        const container =
            document.getElementById(
                "educationContainer"
            );

        if (!container) {
            return;
        }


        const firstCard =
            container.querySelector(
                ".repeatable-card"
            );


        items.forEach((item, index) => {

            let card;

            if (index === 0) {

                card = firstCard;

            } else {

                addEducationButton?.click();

                const cards =
                    container.querySelectorAll(
                        ".repeatable-card"
                    );

                card =
                    cards[cards.length - 1];
            }


            if (!card) {
                return;
            }


            const degree =
                card.querySelector(
                    ".education-degree"
                );

            const institution =
                card.querySelector(
                    ".education-institution"
                );

            const year =
                card.querySelector(
                    ".education-year"
                );

            const grade =
                card.querySelector(
                    ".education-grade"
                );


            if (degree) {
                degree.value =
                    item.degree || "";
            }

            if (institution) {
                institution.value =
                    item.institution || "";
            }

            if (year) {
                year.value =
                    item.year || "";
            }

            if (grade) {
                grade.value =
                    item.grade || "";
            }
        });
    }


    /* =====================================================
       RESTORE EXPERIENCE
    ===================================================== */

    function restoreExperience(items) {

        if (!items.length) {
            return;
        }

        const container =
            document.getElementById(
                "experienceContainer"
            );

        if (!container) {
            return;
        }


        const firstCard =
            container.querySelector(
                ".repeatable-card"
            );


        items.forEach((item, index) => {

            let card;

            if (index === 0) {

                card = firstCard;

            } else {

                addExperienceButton?.click();

                const cards =
                    container.querySelectorAll(
                        ".repeatable-card"
                    );

                card =
                    cards[cards.length - 1];
            }


            if (!card) {
                return;
            }


            const title =
                card.querySelector(
                    ".experience-title"
                );

            const company =
                card.querySelector(
                    ".experience-company"
                );

            const start =
                card.querySelector(
                    ".experience-start"
                );

            const end =
                card.querySelector(
                    ".experience-end"
                );

            const description =
                card.querySelector(
                    ".experience-description"
                );


            if (title) {
                title.value =
                    item.title || "";
            }

            if (company) {
                company.value =
                    item.company || "";
            }

            if (start) {
                start.value =
                    item.start || "";
            }

            if (end) {
                end.value =
                    item.end || "";
            }

            if (description) {
                description.value =
                    item.description || "";
            }
        });
    }


    /* =====================================================
       RESTORE PROJECTS
    ===================================================== */

    function restoreProjects(items) {

        if (!items.length) {
            return;
        }

        const container =
            document.getElementById(
                "projectsContainer"
            );

        if (!container) {
            return;
        }


        const firstCard =
            container.querySelector(
                ".repeatable-card"
            );


        items.forEach((item, index) => {

            let card;

            if (index === 0) {

                card = firstCard;

            } else {

                addProjectButton?.click();

                const cards =
                    container.querySelectorAll(
                        ".repeatable-card"
                    );

                card =
                    cards[cards.length - 1];
            }


            if (!card) {
                return;
            }


            const name =
                card.querySelector(
                    ".project-name"
                );

            const technologies =
                card.querySelector(
                    ".project-technologies"
                );

            const description =
                card.querySelector(
                    ".project-description"
                );

            const link =
                card.querySelector(
                    ".project-link"
                );


            if (name) {
                name.value =
                    item.name || "";
            }

            if (technologies) {
                technologies.value =
                    item.technologies || "";
            }

            if (description) {
                description.value =
                    item.description || "";
            }

            if (link) {
                link.value =
                    item.link || "";
            }
        });
    }


    /* =====================================================
       INITIALIZE
    ===================================================== */

    loadSavedResume();

    document
        .querySelectorAll(
            ".repeatable-card"
        )
        .forEach(card => {

            attachDynamicListeners(card);
        });


    updateProgress();
    updatePreview();

    showStep(0);


    console.log(
        "EduVision AI: Resume Builder loaded successfully."
    );

});