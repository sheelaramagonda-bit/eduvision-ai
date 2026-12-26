
/* ============================================================
   EDUVISION AI — WELCOME INTRO AND ROBOT VOICE
   Complete Updated JavaScript
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {
    "use strict";

    /* ========================================================
       1. PREVENT DUPLICATE INITIALIZATION
    ======================================================== */

    if (window.__eduvisionWelcomeIntroInitialized) {
        return;
    }

    window.__eduvisionWelcomeIntroInitialized = true;

    /* ========================================================
       2. ELEMENTS AND SETTINGS
    ======================================================== */

    const intro = document.getElementById("liquidIntro");
    const introText = document.getElementById("introText");
    const progressFill = document.querySelector(".aura-progress-fill");
    const speechBubble = document.querySelector(".aura-speech-bubble");
    const robotStage = document.querySelector(".aura-robot-stage");
    const robotImage = document.querySelector(".aura-robot-image");

    const welcomeMessage =
        "Welcome to EduVision AI. Hope you learn, grow, and succeed.";

    const words = welcomeMessage.split(/\s+/);

    const WORD_DELAY = 500;
    const MIN_INTRO_DURATION = 8000;
    const MAX_INTRO_DURATION = 60000;

    let finished = false;
    let introStarted = false;
    let speechStarted = false;
    let speechFinished = false;
    let animationFinished = false;

    let startedAt = 0;
    let speechTimer = null;
    let finishTimer = null;
    let minimumTimer = null;
    let wordTimers = [];

    /* ========================================================
       3. WELCOME TEXT ANIMATION
    ======================================================== */

    function showWelcomeMessage() {
        if (!introText) {
            animationFinished = true;
        } else {
            introText.textContent = "";

            words.forEach(function (word, index) {
                const span = document.createElement("span");

                span.textContent = word + " ";
                span.style.opacity = "0";
                span.style.display = "inline-block";
                span.style.transition = "opacity 0.3s ease";

                introText.appendChild(span);

                const timer = window.setTimeout(function () {
                    if (finished) return;

                    span.style.opacity = "1";

                    if (progressFill) {
                        const textProgress =
                            ((index + 1) / words.length) * 90;

                        progressFill.style.width =
                            textProgress + "%";
                    }

                    if (index === words.length - 1) {
                        animationFinished = true;
                        checkIntroCompletion();
                    }
                }, 300 + index * WORD_DELAY);

                wordTimers.push(timer);
            });
        }

        if (speechBubble) {
            speechBubble.textContent = welcomeMessage;
            speechBubble.classList.add("visible");
        }
    }

    /* ========================================================
       4. SELECT AN ENGLISH VOICE
    ======================================================== */

    function chooseEnglishVoice(speech) {
        const voices = speech.getVoices();

        const preferredNames = [
            "zira",
            "aria",
            "jenny",
            "samantha",
            "susan",
            "hazel",
            "female",
            "google us english"
        ];

        const preferredVoice = voices.find(function (voice) {
            const name = voice.name.toLowerCase();
            const isEnglish =
                voice.lang &&
                voice.lang.toLowerCase().startsWith("en");

            return (
                isEnglish &&
                preferredNames.some(function (preferredName) {
                    return name.includes(preferredName);
                })
            );
        });

        if (preferredVoice) {
            return preferredVoice;
        }

        return voices.find(function (voice) {
            return (
                voice.lang &&
                voice.lang.toLowerCase().startsWith("en-IN")
            );
        }) || voices.find(function (voice) {
            return (
                voice.lang &&
                voice.lang.toLowerCase().startsWith("en")
            );
        }) || null;
    }

    /* ========================================================
       5. PLAY WELCOME VOICE ONLY ONCE
    ======================================================== */

    function speakWelcomeMessage() {
        if (finished || speechStarted) return;

        if (
            !("speechSynthesis" in window) ||
            typeof window.SpeechSynthesisUtterance === "undefined"
        ) {
            speechFinished = true;
            checkIntroCompletion();
            return;
        }

        speechStarted = true;

        const speech = window.speechSynthesis;
        const utterance =
            new window.SpeechSynthesisUtterance(welcomeMessage);

        utterance.rate = 0.95;
        utterance.pitch = 1.15;
        utterance.volume = 1.0;
        utterance.lang = "en-IN";

        const voice = chooseEnglishVoice(speech);

        if (voice) {
            utterance.voice = voice;
        }

        utterance.onstart = function () {
            if (finished) return;

            if (speechBubble) {
                speechBubble.textContent = welcomeMessage;
                speechBubble.classList.add("visible", "speaking");
            }
        };

        utterance.onend = function () {
            speechFinished = true;

            if (speechBubble) {
                speechBubble.classList.remove("speaking");
            }

            checkIntroCompletion();
        };

        utterance.onerror = function (event) {
            console.error(
                "EduVision welcome speech error:",
                event.error
            );

            speechFinished = true;

            if (speechBubble) {
                speechBubble.classList.remove("speaking");
            }

            checkIntroCompletion();
        };

        speech.speak(utterance);
    }

    /* ========================================================
       6. CHECK INTRO COMPLETION
    ======================================================== */

    function checkIntroCompletion() {
        if (finished) return;

        if (!speechFinished || !animationFinished) {
            return;
        }

        const elapsed = Date.now() - startedAt;
        const remaining = MIN_INTRO_DURATION - elapsed;

        if (remaining > 0) {
            if (minimumTimer === null) {
                minimumTimer = window.setTimeout(function () {
                    minimumTimer = null;
                    checkIntroCompletion();
                }, remaining);
            }

            return;
        }

        finishIntro();
    }

    /* ========================================================
       7. FINISH INTRO AND SHOW DASHBOARD
    ======================================================== */

    function finishIntro() {
        if (finished) return;

        if (!speechFinished || !animationFinished) {
            return;
        }

        finished = true;

        wordTimers.forEach(function (timer) {
            window.clearTimeout(timer);
        });

        wordTimers = [];

        if (speechTimer !== null) {
            window.clearTimeout(speechTimer);
            speechTimer = null;
        }

        if (finishTimer !== null) {
            window.clearTimeout(finishTimer);
            finishTimer = null;
        }

        if (minimumTimer !== null) {
            window.clearTimeout(minimumTimer);
            minimumTimer = null;
        }

        if (progressFill) {
            progressFill.style.width = "100%";
        }

        if (speechBubble) {
            speechBubble.classList.remove("speaking");
        }

        if (intro) {
            intro.classList.add("intro-finished");
            intro.style.transition = "opacity 0.7s ease";
            intro.style.opacity = "0";
            intro.style.pointerEvents = "none";

            window.setTimeout(function () {
                intro.style.display = "none";
                document.body.classList.remove("intro-active");
                document.body.style.overflow = "";
            }, 750);
        } else {
            document.body.classList.remove("intro-active");
            document.body.style.overflow = "";
        }
    }

    /* ========================================================
       8. SAFETY FALLBACK
    ======================================================== */

    function checkSpeechFallback() {
        finishTimer = null;

        if (finished) return;

        const speech = window.speechSynthesis;

        if (
            !speechFinished &&
            speech &&
            (speech.speaking || speech.pending)
        ) {
            finishTimer = window.setTimeout(
                checkSpeechFallback,
                2000
            );

            return;
        }

        if (!speechFinished) {
            speechFinished = true;

            if (speechBubble) {
                speechBubble.classList.remove("speaking");
            }
        }

        if (!animationFinished) {
            finishTimer = window.setTimeout(
                checkSpeechFallback,
                500
            );

            return;
        }

        checkIntroCompletion();
    }

    /* ========================================================
       9. START INTRO ONCE
    ======================================================== */

    function startIntro() {
        if (!intro || introStarted || finished) return;

        introStarted = true;
        startedAt = Date.now();

        document.body.classList.add("intro-active");
        document.body.style.overflow = "hidden";

        showWelcomeMessage();

        speechTimer = window.setTimeout(function () {
            speechTimer = null;

            if (!finished && !speechStarted) {
                speakWelcomeMessage();
            }
        }, 500);

        finishTimer = window.setTimeout(
            checkSpeechFallback,
            MAX_INTRO_DURATION
        );
    }

    if (
        intro &&
        !intro.classList.contains("intro-finished") &&
        window.getComputedStyle(intro).display !== "none"
    ) {
        startIntro();
    }

    /* ========================================================
       10. ROBOT MOUSE MOVEMENT
    ======================================================== */

    if (robotStage && robotImage) {
        robotStage.addEventListener("mousemove", function (event) {
            if (finished) return;

            const rect = robotStage.getBoundingClientRect();

            const moveX =
                (event.clientX - rect.left - rect.width / 2) / 25;

            const moveY =
                (event.clientY - rect.top - rect.height / 2) / 25;

            robotImage.style.transform =
                "translate(" + moveX + "px, " + moveY + "px)";
        });

        robotStage.addEventListener("mouseleave", function () {
            robotImage.style.transform = "translate(0, 0)";
        });
    }

    /* ========================================================
       11. CLEAN UP WHEN LEAVING THE PAGE
    ======================================================== */

    window.addEventListener("pagehide", function () {
        if (speechTimer !== null) {
            window.clearTimeout(speechTimer);
        }

        if (finishTimer !== null) {
            window.clearTimeout(finishTimer);
        }

        if (minimumTimer !== null) {
            window.clearTimeout(minimumTimer);
        }

        wordTimers.forEach(function (timer) {
            window.clearTimeout(timer);
        });

        if ("speechSynthesis" in window) {
            window.speechSynthesis.cancel();
        }
    });
});
