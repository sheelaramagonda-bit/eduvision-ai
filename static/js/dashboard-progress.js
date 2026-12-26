
/* ============================================================
   EDUVISION AI — DASHBOARD PROGRESS
   File: static/js/dashboard-progress.js

   Features:
   - Loads real progress from Flask
   - Updates all four dashboard counters
   - Updates current learning streak
   - Highlights active days from Monday to Sunday
   - Refreshes when the dashboard becomes visible
   - Keeps the welcome intro controller separate
   ============================================================ */

(function () {
    "use strict";

    if (window.__eduvisionProgressInitialized) return;
    window.__eduvisionProgressInitialized = true;

    const API_URL = "/api/dashboard/progress";

    const elements = {
        skills: document.getElementById("skillsAnalyzedCount"),
        problems: document.getElementById("problemsSolvedCount"),
        resumes: document.getElementById("resumesCreatedCount"),
        interviews: document.getElementById("interviewsPracticedCount"),
        streak: document.getElementById("streakDaysCount")
    };

    const dayIds = {
        Mon: "streak-mon",
        Tue: "streak-tue",
        Wed: "streak-wed",
        Thu: "streak-thu",
        Fri: "streak-fri",
        Sat: "streak-sat",
        Sun: "streak-sun"
    };

    function setText(element, value) {
        if (!element) return;

        const number = Number(value);

        element.textContent =
            Number.isFinite(number) ? String(number) : "0";
    }

    function updateWeeklyActivity(weeklyActivity) {
        Object.values(dayIds).forEach(function (id) {
            const marker = document.getElementById(id);

            if (!marker) return;

            marker.classList.remove("active", "completed", "today");
            marker.removeAttribute("title");
            marker.setAttribute("aria-label", "No activity");
            
            const parent = marker.parentElement;

            if (parent) {
                parent.classList.remove("active", "completed", "today");
            }
        });

        if (!Array.isArray(weeklyActivity)) return;

        const today = new Date();

        const todayName = [
            "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"
        ][today.getDay()];

        weeklyActivity.forEach(function (item) {
            if (!item || !dayIds[item.day]) return;

            const marker = document.getElementById(dayIds[item.day]);

            if (!marker) return;

            const active = item.active === true;
            const isToday = item.day === todayName;

            marker.classList.toggle("active", active);
            marker.classList.toggle("completed", active);
            marker.classList.toggle("today", isToday);

            marker.setAttribute(
                "aria-label",
                item.day + (active ? ": Learning activity completed" : ": No learning activity")
            );

            marker.title =
                item.day + (active ? " — Activity recorded" : " — No activity");

            const parent = marker.parentElement;

            if (parent) {
                parent.classList.toggle("active", active);
                parent.classList.toggle("completed", active);
                parent.classList.toggle("today", isToday);
            }
        });
    }

    function updateDashboard(progress) {
        if (!progress || typeof progress !== "object") return;

        setText(elements.skills, progress.skills_analyzed);
        setText(elements.problems, progress.problems_solved);
        setText(elements.resumes, progress.resumes_created);
        setText(elements.interviews, progress.interviews_practiced);
        setText(elements.streak, progress.streak_days);

        updateWeeklyActivity(progress.weekly_activity);
    }

    async function loadDashboardProgress() {
        try {
            const response = await fetch(API_URL, {
                method: "GET",
                credentials: "same-origin",
                headers: {
                    "Accept": "application/json",
                    "X-Requested-With": "XMLHttpRequest"
                },
                cache: "no-store"
            });

            if (response.status === 401) {
                console.warn(
                    "EduVision dashboard progress: login required."
                );
                return;
            }

            if (!response.ok) {
                throw new Error(
                    "Dashboard progress request failed: " +
                    response.status
                );
            }

            const result = await response.json();

            if (!result || result.success !== true) {
                throw new Error(
                    result && result.error
                        ? result.error
                        : "Invalid dashboard progress response."
                );
            }

            updateDashboard(result.progress);

        } catch (error) {
            console.error(
                "EduVision dashboard progress error:",
                error
            );
        }
    }

    function initialize() {
        loadDashboardProgress();

        // Refresh when the user returns to this dashboard tab.
        document.addEventListener("visibilitychange", function () {
            if (!document.hidden) {
                loadDashboardProgress();
            }
        });

        // Refresh after returning through browser history.
        window.addEventListener("pageshow", function () {
            loadDashboardProgress();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, {
            once: true
        });
    } else {
        initialize();
    }
})();
