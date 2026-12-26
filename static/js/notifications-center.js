/* =========================================================
   EDUVISION AI — NOTIFICATIONS CENTER
   File: static/js/notifications-center.js
 
   BACKEND INTEGRATION:
   - GET    /api/notifications
   - GET    /api/notifications/unread-count
   - POST   /api/notifications/<id>/read
   - DELETE /api/notifications/<id>
   - POST   /api/notifications/mark-all-read
   - DELETE /api/notifications/clear-all
   - POST   /api/problem-reports
   - GET    /api/problem-reports/my
   - GET    /api/admin/problem-reports
   - PATCH  /api/admin/problem-reports/<id>
   - POST   /api/support/chat
 
   FEATURES:
   - Notifications and unread counters
   - All / Unread / Read filters
   - Mark one / mark all as read
   - Delete one / clear all
   - Automatic notification refresh
   - AI Support chat with conversation continuity
   - Typing-based AI Support chat
   - Submit problem reports
   - View submitted reports and admin responses
   - Admin report inbox and response modal
   ========================================================= */
 
(() => {
    "use strict";
 
    /* =====================================================
       1. CONFIGURATION
       ===================================================== */
 
    const config = window.EDUVISION_NOTIFICATION_CONFIG || {};
 
    const endpoints = {
        notifications: "/api/notifications",
        unreadCount: "/api/notifications/unread-count",
        markAllRead: "/api/notifications/mark-all-read",
        clearAll: "/api/notifications/clear-all",
        problemReports: "/api/problem-reports",
        myReports: "/api/problem-reports/my",
        adminReports: "/api/admin/problem-reports",
        supportChat: "/api/support/chat",
        ...(config.endpoints || {})
    };
 
    const state = {
        notifications: [],
        currentFilter: "all",
 
        supportConversationId: null,
        supportBusy: false,
 
        adminReports: [],
        adminStatusFilter: "",
 
        notificationLoading: false,
        reportsLoading: false,
        adminLoading: false,
 
        pollingTimer: null,
        pendingConfirmation: null,
        activeAdminReport: null
    };
 
    const $ = (selector, root = document) =>
        root.querySelector(selector);
 
    const $$ = (selector, root = document) =>
        Array.from(root.querySelectorAll(selector));
 
    function getElement(selector) {
        return $(selector);
    }
 
    function escapeHTML(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }
 
    function formatDate(value) {
        if (!value) return "Just now";
 
        const date = new Date(value);
 
        if (Number.isNaN(date.getTime())) {
            return String(value);
        }
 
        return date.toLocaleString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }
 
    function formatRelativeDate(value) {
        if (!value) return "Just now";
 
        const date = new Date(value);
 
        if (Number.isNaN(date.getTime())) {
            return String(value);
        }
 
        const seconds = Math.floor(
            (Date.now() - date.getTime()) / 1000
        );
 
        if (seconds < 60) return "Just now";
 
        if (seconds < 3600) {
            return `${Math.floor(seconds / 60)} min ago`;
        }
 
        if (seconds < 86400) {
            return `${Math.floor(seconds / 3600)} hr ago`;
        }
 
        if (seconds < 604800) {
            return `${Math.floor(seconds / 86400)} days ago`;
        }
 
        return formatDate(value);
    }
 
    function normalizeArray(data, keys = []) {
        if (Array.isArray(data)) return data;
 
        if (data && typeof data === "object") {
            for (const key of keys) {
                if (Array.isArray(data[key])) {
                    return data[key];
                }
            }
        }
 
        return [];
    }
 
    function getNotificationId(item) {
        return item?.id ??
            item?.notification_id ??
            item?.notificationId;
    }
 
    function isRead(item) {
        return Boolean(
            item?.is_read ??
            item?.read ??
            item?.read_status ??
            item?.isRead ??
            false
        );
    }
 
    function getSafeActionURL(value) {
        if (!value) return "";
 
        try {
            const url = new URL(
                String(value),
                window.location.origin
            );
 
            if (url.origin !== window.location.origin) {
                return "";
            }
 
            if (!["http:", "https:"].includes(url.protocol)) {
                return "";
            }
 
            return url.pathname + url.search + url.hash;
 
        } catch {
            return "";
        }
    }
 
    function isAdmin() {
        return Boolean(
            config.isAdmin ||
            document.body.dataset.isAdmin === "true"
        );
    }
 
    /* =====================================================
       2. TOAST MESSAGES
       ===================================================== */
 
    function showToast(message, type = "info") {
        let container = getElement("#toastContainer");
 
        if (!container) {
            container = document.createElement("div");
            container.id = "toastContainer";
            container.className = "toast-container";
 
            document.body.appendChild(container);
        }
 
        const toast = document.createElement("div");
 
        toast.className = `toast ${type}`;
        toast.setAttribute("role", "status");
        toast.textContent = String(message || "");
 
        Object.assign(toast.style, {
            padding: "13px 17px",
            borderRadius: "12px",
            color: "#f7f5ff",
            background: "rgba(20, 23, 52, 0.97)",
            border: "1px solid rgba(157, 139, 255, 0.3)",
            boxShadow: "0 12px 35px rgba(0,0,0,0.35)",
            fontSize: "12px",
            lineHeight: "1.5",
            opacity: "0",
            transform: "translateY(8px)",
            transition: "opacity .2s ease, transform .2s ease"
        });
 
        if (type === "success") {
            toast.style.borderColor =
                "rgba(69, 224, 168, 0.4)";
        }
 
        if (type === "error") {
            toast.style.borderColor =
                "rgba(255, 113, 141, 0.4)";
        }
 
        container.appendChild(toast);
 
        requestAnimationFrame(() => {
            toast.style.opacity = "1";
            toast.style.transform = "translateY(0)";
        });
 
        window.setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(8px)";
 
            window.setTimeout(() => toast.remove(), 250);
        }, 3500);
    }
 
    function setButtonLoading(
        button,
        loading,
        loadingText = "Please wait..."
    ) {
        if (!button) return;
 
        if (loading) {
            if (!button.dataset.originalHTML) {
                button.dataset.originalHTML = button.innerHTML;
            }
 
            button.disabled = true;
 
            button.innerHTML = `
                <i class="fa-solid fa-spinner fa-spin"></i>
                ${escapeHTML(loadingText)}
            `;
 
        } else {
            button.disabled = false;
 
            if (button.dataset.originalHTML) {
                button.innerHTML = button.dataset.originalHTML;
                delete button.dataset.originalHTML;
            }
        }
    }
 
    /* =====================================================
       3. API HELPER
       ===================================================== */
 
    async function apiRequest(url, options = {}) {
        const requestOptions = {
            credentials: "same-origin",
            ...options
        };
 
        requestOptions.headers = {
            Accept: "application/json",
            ...(options.headers || {})
        };
 
        if (
            requestOptions.body &&
            typeof requestOptions.body !== "string" &&
            !(requestOptions.body instanceof FormData)
        ) {
            requestOptions.headers["Content-Type"] =
                "application/json";
 
            requestOptions.body = JSON.stringify(
                requestOptions.body
            );
        }
 
        const response = await fetch(url, requestOptions);
 
        let data = {};
 
        try {
            data = await response.json();
        } catch {
            data = {};
        }
 
        if (!response.ok) {
            throw new Error(
                data?.message ||
                data?.error ||
                data?.detail ||
                `Request failed (${response.status})`
            );
        }
 
        if (
            data?.success === false ||
            data?.ok === false
        ) {
            throw new Error(
                data?.message ||
                data?.error ||
                "The request could not be completed."
            );
        }
 
        return data;
    }
 
    /* =====================================================
       4. NOTIFICATION ICONS
       ===================================================== */
 
    function notificationIcon(item) {
        const category = String(
            item?.category ||
            item?.module ||
            item?.type ||
            "system"
        ).toLowerCase();
 
        if (category.includes("coding")) {
            return {
                icon: "fa-code",
                className: "coding"
            };
        }
 
        if (category.includes("interview")) {
            return {
                icon: "fa-microphone-lines",
                className: "pink"
            };
        }
 
        if (category.includes("resume")) {
            return {
                icon: "fa-file-lines",
                className: "pink"
            };
        }
 
        if (
            category.includes("skill") ||
            category.includes("roadmap")
        ) {
            return {
                icon: "fa-brain",
                className: "success"
            };
        }
 
        if (
            category.includes("problem") ||
            category.includes("report")
        ) {
            return {
                icon: "fa-headset",
                className: "warning"
            };
        }
 
        if (
            category.includes("reminder") ||
            category.includes("alert")
        ) {
            return {
                icon: "fa-bell",
                className: "warning"
            };
        }
 
        if (category.includes("account")) {
            return {
                icon: "fa-user-shield",
                className: "blue"
            };
        }
 
        return {
            icon: "fa-sparkles",
            className: ""
        };
    }
 
    /* =====================================================
       5. NOTIFICATION COUNTERS
       ===================================================== */
 
    function updateNotificationCounters() {
        const total = state.notifications.length;
 
        const unread = state.notifications.filter(
            item => !isRead(item)
        ).length;
 
        const read = total - unread;
 
        const counters = {
            "#totalNotifications": total,
            "#unreadNotifications": unread,
            "#readNotifications": read,
            "#allFilterCount": total,
            "#unreadFilterCount": unread,
            "#readFilterCount": read,
            "#sidebarUnreadCount": unread,
            "#topbarUnreadCount": unread
        };
 
        Object.entries(counters).forEach(([selector, value]) => {
            const element = getElement(selector);
 
            if (element) {
                element.textContent =
                    selector === "#sidebarUnreadCount" ||
                    selector === "#topbarUnreadCount"
                        ? (value > 99 ? "99+" : String(value))
                        : String(value);
            }
        });
 
        const sidebarCount = getElement("#sidebarUnreadCount");
        const topbarCount = getElement("#topbarUnreadCount");
 
        if (sidebarCount) {
            sidebarCount.hidden = unread === 0;
        }
 
        if (topbarCount) {
            topbarCount.hidden = unread === 0;
        }
    }
 
    /* =====================================================
       6. NOTIFICATION FILTERS
       ===================================================== */
 
    function getFilteredNotifications() {
        if (state.currentFilter === "unread") {
            return state.notifications.filter(
                item => !isRead(item)
            );
        }
 
        if (state.currentFilter === "read") {
            return state.notifications.filter(
                item => isRead(item)
            );
        }
 
        return state.notifications;
    }
 
    function setNotificationFilter(filter) {
        if (!["all", "unread", "read"].includes(filter)) {
            return;
        }
 
        state.currentFilter = filter;
 
        $$(".filter-tab").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );
        });
 
        renderNotifications();
    }
 
    /* =====================================================
       7. RENDER NOTIFICATIONS
       ===================================================== */
 
    function renderNotifications() {
        const list = getElement("#notificationList");
 
        if (!list) return;
 
        const notifications = getFilteredNotifications();
 
        if (!notifications.length) {
            let title = "No notifications yet";
            let description =
                "When EduVision has an update for you, it will appear here.";
 
            if (state.currentFilter === "unread") {
                title = "You're all caught up!";
                description =
                    "You don't have any unread notifications.";
            } else if (state.currentFilter === "read") {
                title = "No read notifications yet";
                description =
                    "Notifications you have read will appear here.";
            }
 
            list.innerHTML = `
                <div class="empty-state notification-empty">
                    <i class="fa-solid fa-bell-slash"></i>
                    <h3>${escapeHTML(title)}</h3>
                    <p>${escapeHTML(description)}</p>
                </div>
            `;
 
            return;
        }
 
        list.innerHTML = notifications.map(item => {
            const id = getNotificationId(item);
 
            const title = item?.title || "EduVision Update";
            const message = item?.message || "";
 
            const createdAt =
                item?.created_at ||
                item?.createdAt ||
                item?.timestamp;
 
            const moduleName =
                item?.module ||
                item?.category ||
                "System";
 
            const read = isRead(item);
            const icon = notificationIcon(item);
 
            const actionURL = getSafeActionURL(
                item?.action_url || item?.actionUrl
            );
 
            return `
                <article
                    class="notification-item ${read ? "read" : "unread"}"
                    data-notification-id="${escapeHTML(id)}"
                >
 
                    <div class="notification-icon ${escapeHTML(icon.className)}">
                        <i class="fa-solid ${escapeHTML(icon.icon)}"></i>
                    </div>
 
                    <div class="notification-content notification-item-content">
 
                        <h3>${escapeHTML(title)}</h3>
 
                        <p>${escapeHTML(message)}</p>
 
                        <div class="notification-meta notification-item-meta">
 
                            <span>
                                <i class="fa-regular fa-clock"></i>
                                ${escapeHTML(formatRelativeDate(createdAt))}
                            </span>
 
                            <span>
                                <i class="fa-solid fa-layer-group"></i>
                                ${escapeHTML(moduleName)}
                            </span>
 
                            ${read ? "" : `
                                <span class="unread-label">
                                    <i class="fa-solid fa-circle"></i>
                                    New
                                </span>
                            `}
 
                        </div>
 
                        ${actionURL ? `
                            <a
                                class="notification-action-link"
                                href="${escapeHTML(actionURL)}"
                            >
                                Open module
                                <i class="fa-solid fa-arrow-up-right-from-square"></i>
                            </a>
                        ` : ""}
 
                    </div>
 
                    <div class="notification-actions notification-item-actions">
 
                        ${read ? "" : `
                            <button
                                type="button"
                                class="mark-read-btn"
                                data-action="mark-read"
                                data-id="${escapeHTML(id)}"
                                title="Mark as read"
                                aria-label="Mark as read"
                            >
                                <i class="fa-solid fa-check"></i>
                            </button>
                        `}
 
                        <button
                            type="button"
                            class="delete-notification-btn delete"
                            data-action="delete"
                            data-id="${escapeHTML(id)}"
                            title="Delete notification"
                            aria-label="Delete notification"
                        >
                            <i class="fa-solid fa-trash"></i>
                        </button>
 
                    </div>
 
                </article>
            `;
        }).join("");
    }
 
    /* =====================================================
       8. LOAD NOTIFICATIONS
       ===================================================== */
 
    async function loadNotifications(options = {}) {
        const { showLoading = false } = options;
 
        const list = getElement("#notificationList");
 
        if (state.notificationLoading) return;
 
        state.notificationLoading = true;
 
        if (showLoading && list) {
            list.innerHTML = `
                <div class="loading-state">
                    <div class="loading-spinner"></div>
                    <p>Loading notifications...</p>
                </div>
            `;
        }
 
        try {
            const data = await apiRequest(
                endpoints.notifications
            );
 
            state.notifications = normalizeArray(data, [
                "notifications",
                "items",
                "results"
            ]);
 
            renderNotifications();
            updateNotificationCounters();
 
        } catch (error) {
            console.error(
                "Notifications loading error:",
                error
            );
 
            if (list && showLoading) {
                list.innerHTML = `
                    <div class="empty-state">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        <h3>Couldn't load notifications</h3>
                        <p>${escapeHTML(error.message)}</p>
 
                        <button
                            type="button"
                            class="secondary-button"
                            data-action="reload-notifications"
                        >
                            <i class="fa-solid fa-rotate"></i>
                            Try again
                        </button>
                    </div>
                `;
            }
 
            if (showLoading) {
                showToast(
                    error.message || "Unable to load notifications.",
                    "error"
                );
            }
 
        } finally {
            state.notificationLoading = false;
        }
    }
 
    async function loadUnreadCount() {
        try {
            const data = await apiRequest(
                endpoints.unreadCount
            );
 
            const count = Number(
                data?.unread_count ?? 0
            );
 
            const sidebarCount = getElement(
                "#sidebarUnreadCount"
            );
 
            const topbarCount = getElement(
                "#topbarUnreadCount"
            );
 
            if (sidebarCount) {
                sidebarCount.textContent =
                    count > 99 ? "99+" : String(count);
 
                sidebarCount.hidden = count === 0;
            }
 
            if (topbarCount) {
                topbarCount.textContent =
                    count > 99 ? "99+" : String(count);
 
                topbarCount.hidden = count === 0;
            }
 
        } catch (error) {
            console.warn(
                "Unread count could not be loaded:",
                error
            );
        }
    }
 
    /* =====================================================
       9. MARK NOTIFICATIONS AS READ
       ===================================================== */
 
    async function markNotificationRead(id) {
        if (id === undefined || id === null || id === "") {
            return;
        }
 
        try {
            await apiRequest(
                `${endpoints.notifications}/${encodeURIComponent(id)}/read`,
                {
                    method: "POST",
                    body: {}
                }
            );
 
            state.notifications = state.notifications.map(item => {
                if (
                    String(getNotificationId(item)) === String(id)
                ) {
                    return {
                        ...item,
                        is_read: true
                    };
                }
 
                return item;
            });
 
            renderNotifications();
            updateNotificationCounters();
 
            await loadUnreadCount();
 
        } catch (error) {
            showToast(
                error.message || "Couldn't mark notification as read.",
                "error"
            );
        }
    }
 
    async function markAllNotificationsRead() {
        const button = getElement("#markAllReadButton");
 
        try {
            setButtonLoading(button, true, "Marking...");
 
            await apiRequest(
                endpoints.markAllRead,
                {
                    method: "POST",
                    body: {}
                }
            );
 
            state.notifications = state.notifications.map(item => ({
                ...item,
                is_read: true
            }));
 
            renderNotifications();
            updateNotificationCounters();
 
            await loadUnreadCount();
 
            showToast(
                "All notifications marked as read.",
                "success"
            );
 
        } catch (error) {
            showToast(
                error.message || "Couldn't mark all as read.",
                "error"
            );
 
        } finally {
            setButtonLoading(button, false);
        }
    }
 
    /* =====================================================
       10. DELETE NOTIFICATIONS
       ===================================================== */
 
    async function deleteNotification(id) {
        if (id === undefined || id === null || id === "") {
            return;
        }
 
        try {
            await apiRequest(
                `${endpoints.notifications}/${encodeURIComponent(id)}`,
                {
                    method: "DELETE"
                }
            );
 
            state.notifications = state.notifications.filter(
                item =>
                    String(getNotificationId(item)) !== String(id)
            );
 
            renderNotifications();
            updateNotificationCounters();
 
            await loadUnreadCount();
 
            showToast(
                "Notification deleted.",
                "success"
            );
 
        } catch (error) {
            showToast(
                error.message || "Couldn't delete notification.",
                "error"
            );
        }
    }
 
    async function clearAllNotifications() {
        const confirmed = await showConfirmation(
            "Clear all notifications?",
            "This will permanently clear all your notifications."
        );
 
        if (!confirmed) return;
 
        const button = getElement("#clearAllButton");
 
        try {
            setButtonLoading(button, true, "Clearing...");
 
            await apiRequest(
                endpoints.clearAll,
                {
                    method: "DELETE"
                }
            );
 
            state.notifications = [];
 
            renderNotifications();
            updateNotificationCounters();
 
            await loadUnreadCount();
 
            showToast(
                "All notifications cleared.",
                "success"
            );
 
        } catch (error) {
            showToast(
                error.message || "Couldn't clear notifications.",
                "error"
            );
 
        } finally {
            setButtonLoading(button, false);
        }
    }
 
    /* =====================================================
       11. CONFIRMATION MODAL
       ===================================================== */
 
    function showConfirmation(title, message) {
        const modal = getElement("#confirmationModal");
 
        if (!modal) {
            return Promise.resolve(
                window.confirm(message)
            );
        }
 
        const titleElement = getElement(
            "#confirmationTitle"
        );
 
        const messageElement = getElement(
            "#confirmationMessage"
        );
 
        if (titleElement) {
            titleElement.textContent = title;
        }
 
        if (messageElement) {
            messageElement.textContent = message;
        }
 
        modal.hidden = false;
        modal.classList.add("active");
 
        return new Promise(resolve => {
            state.pendingConfirmation = resolve;
        });
    }
 
    function closeConfirmation(result = false) {
        const modal = getElement("#confirmationModal");
 
        if (modal) {
            modal.hidden = true;
            modal.classList.remove("active");
        }
 
        if (typeof state.pendingConfirmation === "function") {
            const resolve = state.pendingConfirmation;
            state.pendingConfirmation = null;
            resolve(result);
        }
    }
 
    /* =====================================================
       12. AI SUPPORT CHAT
       ===================================================== */
 
    function getChatMessagesContainer() {
        return getElement("#supportChatMessages");
    }
 
    function getChatInput() {
        return getElement("#supportMessageInput");
    }
 
    function scrollChatToBottom() {
        const container = getChatMessagesContainer();
 
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }
 
    // Render a small, safe subset of Markdown used by AI replies.
    // Text is always inserted as text nodes; AI output is never treated as HTML.
    function appendFormattedInline(parent, value) {
        const pattern = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
        const parts = String(value ?? "").split(pattern);
 
        parts.forEach(part => {
            if (!part) return;
 
            if (part.startsWith("**") && part.endsWith("**")) {
                const strong = document.createElement("strong");
                strong.textContent = part.slice(2, -2);
                parent.appendChild(strong);
            } else if (part.startsWith("*") && part.endsWith("*")) {
                const emphasis = document.createElement("em");
                emphasis.textContent = part.slice(1, -1);
                parent.appendChild(emphasis);
            } else if (part.startsWith("`") && part.endsWith("`")) {
                const code = document.createElement("code");
                code.textContent = part.slice(1, -1);
                parent.appendChild(code);
            } else {
                parent.appendChild(document.createTextNode(part));
            }
        });
    }
 
    function renderAssistantText(bubble, content) {
        const lines = String(content ?? "").replace(/\r\n?/g, "\n").split("\n");
        let paragraph = null;
        let list = null;
 
        const closeParagraph = () => { paragraph = null; };
        const closeList = () => { list = null; };
 
        lines.forEach(rawLine => {
            const line = rawLine.trim();
            if (!line) {
                closeParagraph();
                closeList();
                return;
            }
 
            const heading = line.match(/^#{1,3}\s+(.+)$/);
            const bullet = line.match(/^[-*•]\s+(.+)$/);
            const numbered = line.match(/^\d+[.)]\s+(.+)$/);
 
            if (heading) {
                closeParagraph();
                closeList();
                const headingElement = document.createElement("strong");
                headingElement.className = "chat-response-heading";
                appendFormattedInline(headingElement, heading[1]);
                bubble.appendChild(headingElement);
            } else if (bullet || numbered) {
                closeParagraph();
                const listType = numbered ? "ol" : "ul";
                if (!list || list.tagName.toLowerCase() !== listType) {
                    closeList();
                    list = document.createElement(listType);
                    bubble.appendChild(list);
                }
                const item = document.createElement("li");
                appendFormattedInline(item, (bullet || numbered)[1]);
                list.appendChild(item);
            } else {
                closeList();
                if (!paragraph) {
                    paragraph = document.createElement("p");
                    bubble.appendChild(paragraph);
                } else {
                    paragraph.appendChild(document.createTextNode(" "));
                }
                appendFormattedInline(paragraph, line);
            }
        });
    }
 
    function appendChatMessage(role, content, options = {}) {
        const container = getChatMessagesContainer();
 
        if (!container) return null;
 
        const isUser = role === "user";
 
        const message = document.createElement("div");
 
        message.className =
            `chat-message ${isUser ? "user-message" : "assistant-message"}`;
 
        const avatar = document.createElement("div");
 
        avatar.className = "message-avatar";
 
        avatar.innerHTML = isUser
            ? '<i class="fa-solid fa-user"></i>'
            : '<i class="fa-solid fa-robot"></i>';
 
        const messageContent = document.createElement("div");
 
        messageContent.className = "message-content";
 
        const bubble = document.createElement("div");
 
        bubble.className = "message-bubble";
 
        if (options.pending) {
            bubble.innerHTML = `
                <span class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </span>
            `;
        } else if (isUser) {
            const paragraph = document.createElement("p");
            paragraph.textContent = String(content || "");
            bubble.appendChild(paragraph);
        } else {
            renderAssistantText(bubble, content);
        }
 
        const time = document.createElement("span");
 
        time.className = "message-time";
        time.textContent = isUser
            ? "You"
            : "AI Assistant";
 
        messageContent.appendChild(bubble);
        messageContent.appendChild(time);
 
        message.appendChild(avatar);
        message.appendChild(messageContent);
 
        container.appendChild(message);
 
        scrollChatToBottom();
 
        return message;
    }
 
    function removeChatMessage(message) {
        if (message?.parentNode) {
            message.remove();
        }
    }
 
    function getSupportResponse(data) {
        return (
            data?.answer ??
            data?.reply ??
            data?.response ??
            data?.assistant_message ??
            ""
        );
    }
 
    function updateChatTyping(isTyping) {
        const indicator = getElement(
            "#supportTypingIndicator"
        );
 
        if (indicator) {
            indicator.hidden = !isTyping;
        }
 
        scrollChatToBottom();
    }
 
    async function sendSupportMessage(text) {
        const messageText = String(text || "").trim();
 
        if (!messageText || state.supportBusy) {
            return;
        }
 
        if (messageText.length > 5000) {
            showToast(
                "Your message is too long. Please keep it under 5000 characters.",
                "error"
            );
 
            return;
        }
 
        state.supportBusy = true;
 
        const input = getChatInput();
        const sendButton = getElement(
            "#sendSupportMessageButton"
        );
 
        if (input) {
            input.value = "";
            input.disabled = true;
        }
 
        if (sendButton) {
            sendButton.disabled = true;
        }
 
        appendChatMessage("user", messageText);
 
        updateChatTyping(true);
 
        try {
            const payload = {
                message: messageText
            };
 
            if (state.supportConversationId !== null) {
                payload.conversation_id =
                    state.supportConversationId;
            }
 
            const data = await apiRequest(
                endpoints.supportChat,
                {
                    method: "POST",
                    body: payload
                }
            );
 
            if (data?.conversation_id !== undefined) {
                state.supportConversationId =
                    data.conversation_id;
            }
 
            updateChatTyping(false);
 
            const reply = getSupportResponse(data);
 
            if (reply) {
                appendChatMessage(
                    "assistant",
                    String(reply)
                );
 
 
            } else {
                appendChatMessage(
                    "assistant",
                    "The server did not return an answer. Please try again."
                );
            }
 
        } catch (error) {
            updateChatTyping(false);
 
            appendChatMessage(
                "assistant",
                `Sorry, I couldn't connect to EduVision Support. ${error.message || "Please try again."}`
            );
 
            showToast(
                error.message || "AI Support request failed.",
                "error"
            );
 
        } finally {
            state.supportBusy = false;
 
            if (input) {
                input.disabled = false;
                input.focus();
            }
 
            if (sendButton) {
                sendButton.disabled = false;
            }
        }
    }
 
    function clearSupportChat() {
        if (state.supportBusy) {
            showToast(
                "Please wait until the current response is complete.",
                "info"
            );
 
            return;
        }
 
        const container = getChatMessagesContainer();
 
        if (container) {
            container.innerHTML = "";
        }
 
        state.supportConversationId = null;
 
        appendChatMessage(
            "assistant",
            "Hello! Welcome to EduVision AI Support. Tell me which EduVision module you need help with, and I'll guide you step by step."
        );
 
        showToast("New support chat started.", "success");
    }
 
    /* =====================================================
       15. PROBLEM REPORT SUBMISSION
       ===================================================== */
 
    function getFormValue(form, name) {
        const field = form.querySelector(
            `[name="${name}"]`
        );
 
        return field
            ? String(field.value || "").trim()
            : "";
    }
 
    async function submitProblemReport(event) {
        event.preventDefault();
 
        const form = event.currentTarget;
 
        const submitButton = getElement(
            "#submitProblemReportButton"
        );
 
        const payload = {
            module: getFormValue(form, "module"),
            category: getFormValue(form, "category"),
            subject: getFormValue(form, "subject"),
            description: getFormValue(form, "description")
        };
 
        if (
            !payload.module ||
            !payload.category ||
            !payload.subject ||
            !payload.description
        ) {
            showToast(
                "Please complete all required report fields.",
                "error"
            );
 
            return;
        }
 
        if (payload.subject.length > 200) {
            showToast(
                "The report subject must be 200 characters or fewer.",
                "error"
            );
 
            return;
        }
 
        if (
            payload.description.length < 10 ||
            payload.description.length > 5000
        ) {
            showToast(
                "Please enter a description between 10 and 5000 characters.",
                "error"
            );
 
            return;
        }
 
        try {
            setButtonLoading(
                submitButton,
                true,
                "Submitting..."
            );
 
            const data = await apiRequest(
                endpoints.problemReports,
                {
                    method: "POST",
                    body: payload
                }
            );
 
            form.reset();
 
            updateReportCharacterCounter();
 
            const feedback = getElement(
                "#reportFormFeedback"
            );
 
            if (feedback) {
                feedback.textContent =
                    data.message ||
                    "Your problem report has been submitted successfully.";
 
                feedback.classList.add("success");
                feedback.classList.remove("error");
            }
 
            showToast(
                data.message ||
                "Your problem report has been submitted successfully.",
                "success"
            );
 
            await Promise.all([
                loadMyReports(),
                loadNotifications(),
                loadUnreadCount()
            ]);
 
        } catch (error) {
            const feedback = getElement(
                "#reportFormFeedback"
            );
 
            if (feedback) {
                feedback.textContent = error.message;
                feedback.classList.add("error");
                feedback.classList.remove("success");
            }
 
            showToast(
                error.message || "Couldn't submit your report.",
                "error"
            );
 
        } finally {
            setButtonLoading(
                submitButton,
                false
            );
        }
    }
 
    function updateReportCharacterCounter() {
        const description = getElement(
            "#reportDescription"
        );
 
        const counter = getElement(
            "#reportCharacterCount"
        );
 
        if (!description || !counter) return;
 
        counter.textContent =
            String(description.value.length);
    }
 
    /* =====================================================
       16. REPORT STATUS HELPERS
       ===================================================== */
 
    function getReportStatusClass(status) {
        const normalized = String(status || "pending")
            .toLowerCase()
            .replaceAll(" ", "_")
            .replaceAll("-", "_");
 
        if (normalized === "in_progress") {
            return "in_progress";
        }
 
        if (normalized === "resolved") {
            return "resolved";
        }
 
        return "pending";
    }
 
    function getReportStatusLabel(status) {
        return String(status || "pending")
            .replaceAll("_", " ")
            .replaceAll("-", " ");
    }
 
    /* =====================================================
       17. MY SUBMITTED REPORTS
       ===================================================== */
 
    function renderMyReports(reports) {
        const countElement = getElement(
            "#myReportsCount"
        );
 
        if (countElement) {
            countElement.textContent =
                String(reports.length);
        }
 
        const container = getElement(
            "#myReportsList"
        );
 
        if (!container) return;
 
        if (!reports.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-inbox"></i>
                    <h3>No reports submitted yet</h3>
                    <p>
                        Your submitted problem reports and their
                        progress will appear here.
                    </p>
                </div>
            `;
 
            return;
        }
 
        container.innerHTML = reports.map(report => {
            const status = report?.status || "pending";
 
            const statusClass =
                getReportStatusClass(status);
 
            const subject =
                report?.subject || "Problem report";
 
            const description =
                report?.description || "";
 
            const createdAt =
                report?.created_at;
 
            const updatedAt =
                report?.updated_at;
 
            const moduleName =
                report?.module || "EduVision";
 
            const category =
                report?.category || "";
 
            const response =
                report?.admin_response || "";
 
            return `
                <article class="report-item my-report-item">
 
                    <div class="report-item-header my-report-item-header">
 
                        <div>
                            <h3>${escapeHTML(subject)}</h3>
 
                            <p>
                                ${escapeHTML(moduleName)}
                                ${category
                                    ? ` · ${escapeHTML(category)}`
                                    : ""}
                            </p>
 
                            <p>
                                <i class="fa-regular fa-clock"></i>
                                ${escapeHTML(formatDate(createdAt))}
                            </p>
                        </div>
 
                        <span class="status-badge ${escapeHTML(statusClass)}">
                            ${escapeHTML(getReportStatusLabel(status))}
                        </span>
 
                    </div>
 
                    <p>${escapeHTML(description)}</p>
 
                    ${response ? `
                        <div class="admin-response report-response">
 
                            <strong>
                                <i class="fa-solid fa-reply"></i>
                                Admin response
                            </strong>
 
                            <p>${escapeHTML(response)}</p>
 
                            ${updatedAt ? `
                                <small>
                                    Updated: ${escapeHTML(formatDate(updatedAt))}
                                </small>
                            ` : ""}
 
                        </div>
                    ` : `
                        <div class="report-note">
                            <i class="fa-solid fa-hourglass-half"></i>
                            <span>Waiting for administrator review.</span>
                        </div>
                    `}
 
                </article>
            `;
        }).join("");
    }
 
    async function loadMyReports() {
        const container = getElement(
            "#myReportsList"
        );
 
        if (state.reportsLoading) return;
 
        state.reportsLoading = true;
 
        if (container) {
            container.innerHTML = `
                <div class="loading-state">
                    <div class="loading-spinner"></div>
                    <p>Loading your reports...</p>
                </div>
            `;
        }
 
        try {
            const data = await apiRequest(
                endpoints.myReports
            );
 
            const reports = normalizeArray(data, [
                "reports"
            ]);
 
            renderMyReports(reports);
 
        } catch (error) {
            console.error(
                "My reports loading error:",
                error
            );
 
            if (container) {
                container.innerHTML = `
                    <div class="empty-state">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        <h3>Couldn't load your reports</h3>
                        <p>${escapeHTML(error.message)}</p>
                    </div>
                `;
            }
 
        } finally {
            state.reportsLoading = false;
        }
    }
 
    /* =====================================================
       18. ADMIN REPORT INBOX
       ===================================================== */
 
    function getAdminReportsContainer() {
        return getElement("#adminReportsList");
    }
 
    function renderAdminReports(reports) {
        const container = getAdminReportsContainer();
 
        if (!container) return;
 
        if (!reports.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-clipboard-check"></i>
                    <h3>No problem reports found</h3>
                    <p>New student reports will appear here.</p>
                </div>
            `;
 
            return;
        }
 
        container.innerHTML = reports.map(report => {
            const id = report?.id;
 
            const status = report?.status || "pending";
 
            const statusClass =
                getReportStatusClass(status);
 
            const subject =
                report?.subject || "Problem report";
 
            const description =
                report?.description || "";
 
            const moduleName =
                report?.module || "EduVision";
 
            const category =
                report?.category || "General";
 
            const createdAt =
                report?.created_at;
 
            const studentName =
                report?.student_name || "Student";
 
            const studentEmail =
                report?.student_email || "";
 
            const response =
                report?.admin_response || "";
 
            return `
                <article
                    class="admin-report-item"
                    data-report-id="${escapeHTML(id)}"
                >
 
                    <div class="admin-report-header">
 
                        <div>
                            <h3>${escapeHTML(subject)}</h3>
 
                            <p>
                                <i class="fa-solid fa-user"></i>
                                ${escapeHTML(studentName)}
                            </p>
 
                            ${studentEmail ? `
                                <p>
                                    <i class="fa-solid fa-envelope"></i>
                                    ${escapeHTML(studentEmail)}
                                </p>
                            ` : ""}
 
                            <p>
                                ${escapeHTML(moduleName)}
                                · ${escapeHTML(category)}
                            </p>
 
                            <p>
                                <i class="fa-regular fa-clock"></i>
                                ${escapeHTML(formatDate(createdAt))}
                            </p>
                        </div>
 
                        <span class="status-badge ${escapeHTML(statusClass)}">
                            ${escapeHTML(getReportStatusLabel(status))}
                        </span>
 
                    </div>
 
                    <div class="admin-report-description">
                        ${escapeHTML(description)}
                    </div>
 
                    ${response ? `
                        <div class="admin-response">
                            <strong>
                                <i class="fa-solid fa-reply"></i>
                                Previous response
                            </strong>
                            <p>${escapeHTML(response)}</p>
                        </div>
                    ` : ""}
 
                    <div class="admin-report-actions">
 
                        <button
                            type="button"
                            class="primary-button"
                            data-action="open-admin-response"
                            data-id="${escapeHTML(id)}"
                        >
                            <i class="fa-solid fa-pen-to-square"></i>
                            Review and Respond
                        </button>
 
                    </div>
 
                </article>
            `;
        }).join("");
    }
 
    async function loadAdminReports(status = "") {
        if (!isAdmin()) return;
 
        const container = getAdminReportsContainer();
 
        if (!container || state.adminLoading) return;
 
        state.adminLoading = true;
        state.adminStatusFilter = status || "";
 
        container.innerHTML = `
            <div class="loading-state">
                <div class="loading-spinner"></div>
                <p>Loading student reports...</p>
            </div>
        `;
 
        try {
            const url = status
                ? `${endpoints.adminReports}?status=${encodeURIComponent(status)}`
                : endpoints.adminReports;
 
            const data = await apiRequest(url);
 
            state.adminReports = normalizeArray(data, [
                "reports"
            ]);
 
            renderAdminReports(state.adminReports);
 
        } catch (error) {
            console.error(
                "Admin inbox loading error:",
                error
            );
 
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <h3>Couldn't load admin inbox</h3>
                    <p>${escapeHTML(error.message)}</p>
                </div>
            `;
 
        } finally {
            state.adminLoading = false;
        }
    }
 
    /* =====================================================
       19. ADMIN RESPONSE MODAL
       ===================================================== */
 
    function openAdminResponseModal(id) {
        if (!isAdmin()) return;
 
        const report = state.adminReports.find(
            item => String(item.id) === String(id)
        );
 
        if (!report) {
            showToast(
                "Report details could not be found. Refresh the inbox.",
                "error"
            );
 
            return;
        }
 
        state.activeAdminReport = report;
 
        const modal = getElement(
            "#adminResponseModal"
        );
 
        const idInput = getElement(
            "#adminResponseReportId"
        );
 
        const subject = getElement(
            "#adminResponseReportSubject"
        );
 
        const status = getElement(
            "#adminResponseStatus"
        );
 
        const response = getElement(
            "#adminResponseText"
        );
 
        if (!modal || !idInput || !subject || !status || !response) {
            showToast(
                "Admin response form is not available.",
                "error"
            );
 
            return;
        }
 
        idInput.value = report.id;
        subject.textContent =
            `${report.subject || "Problem report"} — ${report.student_name || "Student"}`;
 
        status.value = report.status || "pending";
        response.value = report.admin_response || "";
 
        modal.hidden = false;
        modal.classList.add("active");
    }
 
    function closeAdminResponseModal() {
        const modal = getElement(
            "#adminResponseModal"
        );
 
        if (modal) {
            modal.hidden = true;
            modal.classList.remove("active");
        }
 
        state.activeAdminReport = null;
    }
 
    async function saveAdminResponse() {
        if (!isAdmin()) return;
 
        const id = getElement(
            "#adminResponseReportId"
        )?.value;
 
        const status = getElement(
            "#adminResponseStatus"
        )?.value;
 
        const response = getElement(
            "#adminResponseText"
        )?.value.trim() || "";
 
        const button = getElement(
            "#saveAdminResponse"
        );
 
        if (!id) {
            showToast(
                "Report ID is missing.",
                "error"
            );
 
            return;
        }
 
        if (!["pending", "in_progress", "resolved"].includes(status)) {
            showToast(
                "Please select a valid report status.",
                "error"
            );
 
            return;
        }
 
        if (response.length > 5000) {
            showToast(
                "The response must be 5000 characters or fewer.",
                "error"
            );
 
            return;
        }
 
        try {
            setButtonLoading(
                button,
                true,
                "Saving..."
            );
 
            await apiRequest(
                `${endpoints.adminReports}/${encodeURIComponent(id)}`,
                {
                    method: "PATCH",
                    body: {
                        status: status,
                        admin_response: response
                    }
                }
            );
 
            closeAdminResponseModal();
 
            showToast(
                "Report updated successfully. The student will receive a notification when a response is provided.",
                "success"
            );
 
            await loadAdminReports(
                state.adminStatusFilter
            );
 
        } catch (error) {
            showToast(
                error.message || "Couldn't update the report.",
                "error"
            );
 
        } finally {
            setButtonLoading(
                button,
                false
            );
        }
    }
 
    /* =====================================================
       20. SIDEBAR AND PAGE NAVIGATION
       ===================================================== */
 
    function initializeSidebar() {
        const sidebar = getElement("#sidebar");
        const overlay = getElement("#sidebarOverlay");
 
        const menuToggle = getElement("#menuToggle");
        const closeButton = getElement("#sidebarClose");
 
        function openSidebar() {
            sidebar?.classList.add("open");
            overlay?.classList.add("active");
            document.body.classList.add("sidebar-open");
        }
 
        function closeSidebar() {
            sidebar?.classList.remove("open");
            overlay?.classList.remove("active");
            document.body.classList.remove("sidebar-open");
        }
 
        menuToggle?.addEventListener("click", openSidebar);
        closeButton?.addEventListener("click", closeSidebar);
        overlay?.addEventListener("click", closeSidebar);
 
        $$(".sidebar-navigation .nav-link").forEach(link => {
            link.addEventListener("click", closeSidebar);
        });
 
        const supportButton = getElement(
            "#sidebarSupportButton"
        );
 
        supportButton?.addEventListener("click", () => {
            getElement("#aiSupportSection")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
 
            closeSidebar();
 
            window.setTimeout(() => {
                getChatInput()?.focus();
            }, 500);
        });
 
        const topbarBell = getElement("#topbarBell");
 
        topbarBell?.addEventListener("click", () => {
            getElement("#notificationsSection")?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
 
        const currentDate = getElement("#currentDate");
 
        if (currentDate) {
            currentDate.textContent =
                new Date().toLocaleDateString(undefined, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                });
        }
    }
 
    /* =====================================================
       21. EVENT LISTENERS
       ===================================================== */
 
    function initializeNotificationEvents() {
        getElement("#refreshNotifications")?.addEventListener(
            "click",
            () => loadNotifications({ showLoading: true })
        );
 
        getElement("#markAllReadButton")?.addEventListener(
            "click",
            markAllNotificationsRead
        );
 
        getElement("#clearAllButton")?.addEventListener(
            "click",
            clearAllNotifications
        );
 
        getElement("#notificationFilters")?.addEventListener(
            "click",
            event => {
                const button = event.target.closest(
                    ".filter-tab"
                );
 
                if (!button) return;
 
                setNotificationFilter(
                    button.dataset.filter
                );
            }
        );
 
        getElement("#notificationList")?.addEventListener(
            "click",
            async event => {
                const button = event.target.closest(
                    "[data-action]"
                );
 
                if (!button) return;
 
                const action = button.dataset.action;
                const id = button.dataset.id;
 
                if (action === "mark-read") {
                    await markNotificationRead(id);
                }
 
                if (action === "delete") {
                    const confirmed = await showConfirmation(
                        "Delete notification?",
                        "Are you sure you want to delete this notification?"
                    );
 
                    if (confirmed) {
                        await deleteNotification(id);
                    }
                }
 
                if (action === "reload-notifications") {
                    await loadNotifications({
                        showLoading: true
                    });
                }
            }
        );
 
        getElement("#cancelConfirmation")?.addEventListener(
            "click",
            () => closeConfirmation(false)
        );
 
        getElement("#confirmAction")?.addEventListener(
            "click",
            () => closeConfirmation(true)
        );
 
        getElement("#confirmationModal")?.addEventListener(
            "click",
            event => {
                if (event.target.id === "confirmationModal") {
                    closeConfirmation(false);
                }
            }
        );
 
        getElement("#refreshMyReports")?.addEventListener(
            "click",
            loadMyReports
        );
    }
 
    function initializeSupportEvents() {
        const form = getElement(
            "#supportChatForm"
        );
 
        const input = getChatInput();
 
        form?.addEventListener("submit", event => {
            event.preventDefault();
 
            sendSupportMessage(
                input?.value || ""
            );
        });
 
 
        getElement("#newSupportChatButton")?.addEventListener(
            "click",
            clearSupportChat
        );
 
        $$(".suggestion-button[data-question]").forEach(button => {
            button.addEventListener("click", () => {
                const question = button.dataset.question;
 
                if (question) {
                    sendSupportMessage(question);
                }
            });
        });
 
        input?.addEventListener("keydown", event => {
            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {
                event.preventDefault();
 
                form?.requestSubmit();
            }
        });
    }
 
    function initializeProblemReportEvents() {
        const form = getElement(
            "#problemReportForm"
        );
 
        form?.addEventListener(
            "submit",
            submitProblemReport
        );
 
        getElement("#reportDescription")?.addEventListener(
            "input",
            updateReportCharacterCounter
        );
    }
 
    function initializeAdminEvents() {
        if (!isAdmin()) return;
 
        const statusFilter = getElement(
            "#adminReportStatus"
        );
 
        statusFilter?.addEventListener("change", () => {
            state.adminStatusFilter =
                statusFilter.value || "";
 
            loadAdminReports(
                state.adminStatusFilter
            );
        });
 
        getElement("#refreshAdminReports")?.addEventListener(
            "click",
            () => loadAdminReports(
                state.adminStatusFilter
            )
        );
 
        getElement("#adminReportsList")?.addEventListener(
            "click",
            event => {
                const button = event.target.closest(
                    "[data-action='open-admin-response']"
                );
 
                if (!button) return;
 
                openAdminResponseModal(
                    button.dataset.id
                );
            }
        );
 
        getElement("#saveAdminResponse")?.addEventListener(
            "click",
            saveAdminResponse
        );
 
        getElement("#closeAdminResponseModal")?.addEventListener(
            "click",
            closeAdminResponseModal
        );
 
        getElement("#cancelAdminResponse")?.addEventListener(
            "click",
            closeAdminResponseModal
        );
 
        getElement("#adminResponseModal")?.addEventListener(
            "click",
            event => {
                if (event.target.id === "adminResponseModal") {
                    closeAdminResponseModal();
                }
            }
        );
    }
 
    /* =====================================================
       22. AUTOMATIC REFRESH
       ===================================================== */
 
    function initializeAutomaticRefresh() {
        if (state.pollingTimer) {
            window.clearInterval(state.pollingTimer);
        }
 
        /*
         * Refresh notifications every 30 seconds.
         * This is periodic API polling, not browser push.
         */
 
        state.pollingTimer = window.setInterval(() => {
            if (document.visibilityState === "visible") {
                loadNotifications();
                loadUnreadCount();
                loadMyReports();
 
                if (isAdmin()) {
                    loadAdminReports(
                        state.adminStatusFilter
                    );
                }
            }
        }, 30000);
 
        document.addEventListener(
            "visibilitychange",
            () => {
                if (document.visibilityState === "visible") {
                    loadNotifications();
                    loadUnreadCount();
                    loadMyReports();
 
                    if (isAdmin()) {
                        loadAdminReports(
                            state.adminStatusFilter
                        );
                    }
                }
            }
        );
    }
 
    /* =====================================================
       23. INITIALIZATION
       ===================================================== */
 
    function initialize() {
        console.log(
            "EduVision AI Notifications Center initialized."
        );
 
        initializeSidebar();
 
        initializeNotificationEvents();
        initializeSupportEvents();
        initializeProblemReportEvents();
        initializeAdminEvents();
 
 
        updateReportCharacterCounter();
 
        loadNotifications({ showLoading: true });
        loadUnreadCount();
        loadMyReports();
 
        if (isAdmin()) {
            loadAdminReports();
        }
 
        initializeAutomaticRefresh();
    }
 
    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );
    } else {
        initialize();
    }
 
})();
