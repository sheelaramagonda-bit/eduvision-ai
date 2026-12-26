// ============================================================
// EDUVISION AI - MODERN FILE ATTACHMENT SYSTEM
// ============================================================

(function () {
    "use strict";

    // ============================================================
    // SETTINGS
    // ============================================================

    const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20 MB

    const ALLOWED_EXTENSIONS = [
        // Images
        "png",
        "jpg",
        "jpeg",
        "gif",
        "webp",

        // Documents
        "pdf",
        "docx",
        "txt",
        "md",
        "csv",
        "json",

        // Code
        "py",
        "js",
        "html",
        "css",
        "sql",
        "xml"
    ];

    // ============================================================
    // ELEMENTS
    // ============================================================

    const attachButton =
        document.getElementById("attachButton");

    const messageInput =
        document.getElementById("messageInput");

    if (!attachButton) {
        console.warn(
            "EduVision: Attach button not found."
        );
        return;
    }

    if (!messageInput) {
        console.warn(
            "EduVision: Message input not found."
        );
        return;
    }

    // ============================================================
    // CHANGE PAPERCLIP ICON TO PLUS
    // ============================================================

    const attachIcon =
        attachButton.querySelector("i");

    if (attachIcon) {
        attachIcon.className =
            "fa-solid fa-plus";
    }

    attachButton.title =
        "Add photos & files";

    // ============================================================
    // CREATE HIDDEN FILE INPUT
    // ============================================================

    const fileInput =
        document.createElement("input");

    fileInput.type = "file";
    fileInput.id = "eduvisionFileInput";

    fileInput.multiple = true;

    fileInput.accept =
        ALLOWED_EXTENSIONS
            .map(extension => "." + extension)
            .join(",");

    fileInput.style.display = "none";

    document.body.appendChild(fileInput);

    // ============================================================
    // ATTACHMENT AREA
    // ============================================================

    const attachmentArea =
        document.createElement("div");

    attachmentArea.id =
        "attachmentArea";

    attachmentArea.style.display =
        "none";

    attachmentArea.style.flexWrap =
        "wrap";

    attachmentArea.style.gap =
        "10px";

    attachmentArea.style.margin =
        "8px 0";

    attachmentArea.style.padding =
        "4px 0";

    // ============================================================
    // PLACE ATTACHMENT AREA
    // ============================================================

    const composer =
        messageInput.closest("form") ||
        messageInput.parentElement;

    if (
        composer &&
        composer.parentElement
    ) {
        composer.parentElement.insertBefore(
            attachmentArea,
            composer
        );
    } else {
        document.body.appendChild(
            attachmentArea
        );
    }

    // ============================================================
    // SELECTED FILES
    // ============================================================

    let selectedFiles = [];

    // ============================================================
    // FILE ICON
    // ============================================================

    function getFileIcon(file) {

        const extension =
            file.name
                .toLowerCase()
                .split(".")
                .pop();

        if (
            ["png", "jpg", "jpeg", "gif", "webp"]
                .includes(extension)
        ) {
            return "fa-image";
        }

        if (extension === "pdf") {
            return "fa-file-pdf";
        }

        if (extension === "docx") {
            return "fa-file-word";
        }

        if (
            ["py", "js", "html", "css", "sql", "xml"]
                .includes(extension)
        ) {
            return "fa-file-code";
        }

        if (
            ["csv", "json"].includes(extension)
        ) {
            return "fa-file-lines";
        }

        return "fa-file";
    }

    // ============================================================
    // CREATE ATTACHMENT CARD
    // ============================================================

    function createAttachmentCard(
        file,
        index
    ) {

        const card =
            document.createElement("div");

        card.style.position =
            "relative";

        card.style.display =
            "flex";

        card.style.alignItems =
            "center";

        card.style.gap =
            "9px";

        card.style.width =
            "220px";

        card.style.minHeight =
            "58px";

        card.style.padding =
            "8px 34px 8px 8px";

        card.style.borderRadius =
            "14px";

        card.style.background =
            "rgba(255,255,255,0.08)";

        card.style.border =
            "1px solid rgba(255,255,255,0.15)";

        card.style.backdropFilter =
            "blur(12px)";

        card.style.boxSizing =
            "border-box";

        // ========================================================
        // PREVIEW
        // ========================================================

        let preview;

        if (
            file.type &&
            file.type.startsWith("image/")
        ) {

            preview =
                document.createElement("img");

            preview.src =
                URL.createObjectURL(file);

            preview.style.width =
                "42px";

            preview.style.height =
                "42px";

            preview.style.objectFit =
                "cover";

            preview.style.borderRadius =
                "9px";

            preview.style.flexShrink =
                "0";

        } else {

            preview =
                document.createElement("div");

            preview.style.width =
                "42px";

            preview.style.height =
                "42px";

            preview.style.display =
                "flex";

            preview.style.alignItems =
                "center";

            preview.style.justifyContent =
                "center";

            preview.style.borderRadius =
                "9px";

            preview.style.background =
                "rgba(123,47,247,0.20)";

            const icon =
                document.createElement("i");

            icon.className =
                "fa-solid " +
                getFileIcon(file);

            icon.style.fontSize =
                "19px";

            icon.style.color =
                "#ffffff";

            preview.appendChild(icon);
        }

        card.appendChild(preview);

        // ========================================================
        // FILE INFORMATION
        // ========================================================

        const info =
            document.createElement("div");

        info.style.minWidth =
            "0";

        info.style.flex =
            "1";

        const name =
            document.createElement("div");

        name.textContent =
            file.name;

        name.style.fontSize =
            "12px";

        name.style.fontWeight =
            "600";

        name.style.color =
            "#ffffff";

        name.style.whiteSpace =
            "nowrap";

        name.style.overflow =
            "hidden";

        name.style.textOverflow =
            "ellipsis";

        const size =
            document.createElement("div");

        size.textContent =
            formatFileSize(file.size);

        size.style.fontSize =
            "10px";

        size.style.marginTop =
            "3px";

        size.style.color =
            "rgba(255,255,255,0.55)";

        info.appendChild(name);
        info.appendChild(size);

        card.appendChild(info);

        // ========================================================
        // REMOVE BUTTON
        // ========================================================

        const removeButton =
            document.createElement("button");

        removeButton.type =
            "button";

        removeButton.innerHTML =
            '<i class="fa-solid fa-xmark"></i>';

        removeButton.title =
            "Remove file";

        removeButton.style.position =
            "absolute";

        removeButton.style.top =
            "7px";

        removeButton.style.right =
            "7px";

        removeButton.style.width =
            "22px";

        removeButton.style.height =
            "22px";

        removeButton.style.border =
            "none";

        removeButton.style.borderRadius =
            "50%";

        removeButton.style.background =
            "rgba(255,255,255,0.10)";

        removeButton.style.color =
            "#ffffff";

        removeButton.style.cursor =
            "pointer";

        removeButton.style.display =
            "flex";

        removeButton.style.alignItems =
            "center";

        removeButton.style.justifyContent =
            "center";

        removeButton.style.fontSize =
            "11px";

        removeButton.addEventListener(
            "click",
            function (event) {

                event.preventDefault();
                event.stopPropagation();

                removeFile(index);
            }
        );

        card.appendChild(
            removeButton
        );

        return card;
    }

    // ============================================================
    // FILE SIZE
    // ============================================================

    function formatFileSize(bytes) {

        if (bytes < 1024) {
            return bytes + " B";
        }

        if (bytes < 1024 * 1024) {
            return (
                (bytes / 1024).toFixed(1) +
                " KB"
            );
        }

        return (
            (bytes / (1024 * 1024)).toFixed(1) +
            " MB"
        );
    }

    // ============================================================
    // RENDER ATTACHMENTS
    // ============================================================

    function renderAttachments() {

        attachmentArea.innerHTML =
            "";

        if (
            selectedFiles.length === 0
        ) {

            attachmentArea.style.display =
                "none";

            attachButton.classList
                .remove("has-attachment");

            return;
        }

        selectedFiles.forEach(
            function (file, index) {

                const card =
                    createAttachmentCard(
                        file,
                        index
                    );

                attachmentArea.appendChild(
                    card
                );
            }
        );

        attachmentArea.style.display =
            "flex";

        attachButton.classList.add(
            "has-attachment"
        );
    }

    // ============================================================
    // REMOVE ONE FILE
    // ============================================================

    function removeFile(index) {

        if (
            selectedFiles[index]
        ) {

            console.log(
                "📎 Removed:",
                selectedFiles[index].name
            );
        }

        selectedFiles.splice(
            index,
            1
        );

        renderAttachments();

        syncFileInput();
    }

    // ============================================================
    // REMOVE ALL
    // ============================================================

    function removeAllFiles() {

        selectedFiles = [];

        fileInput.value = "";

        renderAttachments();

        console.log(
            "📎 All attachments removed."
        );
    }

    // ============================================================
    // SYNC FILE INPUT
    // ============================================================

    function syncFileInput() {

        try {

            const dataTransfer =
                new DataTransfer();

            selectedFiles.forEach(
                function (file) {

                    dataTransfer.items.add(
                        file
                    );
                }
            );

            fileInput.files =
                dataTransfer.files;

        } catch (error) {

            console.warn(
                "EduVision: Could not sync file input.",
                error
            );
        }
    }

    // ============================================================
    // PLUS BUTTON
    // ============================================================

    attachButton.addEventListener(
        "click",
        function (event) {

            event.preventDefault();
            event.stopPropagation();

            fileInput.click();
        }
    );

    // ============================================================
    // FILE SELECTION
    // ============================================================

    fileInput.addEventListener(
        "change",
        function () {

            const files =
                Array.from(
                    fileInput.files || []
                );

            if (
                files.length === 0
            ) {
                return;
            }

            const validFiles = [];

            for (
                const file of files
            ) {

                const fileName =
                    file.name.toLowerCase();

                const extension =
                    fileName.includes(".")
                        ? fileName
                            .split(".")
                            .pop()
                        : "";

                // ------------------------------------------------
                // EXTENSION CHECK
                // ------------------------------------------------

                if (
                    !ALLOWED_EXTENSIONS
                        .includes(extension)
                ) {

                    alert(
                        "This file type is not supported:\n\n" +
                        file.name
                    );

                    continue;
                }

                // ------------------------------------------------
                // SIZE CHECK
                // ------------------------------------------------

                if (
                    file.size >
                    MAX_FILE_SIZE
                ) {

                    alert(
                        "File is too large:\n\n" +
                        file.name +
                        "\n\nMaximum size is 20 MB."
                    );

                    continue;
                }

                validFiles.push(
                    file
                );
            }

            // ----------------------------------------------------
            // ADD VALID FILES
            // ----------------------------------------------------

            if (
                validFiles.length > 0
            ) {

                selectedFiles =
                    selectedFiles.concat(
                        validFiles
                    );

                renderAttachments();

                syncFileInput();

                console.log(
                    "📎 Files selected:",
                    selectedFiles.map(
                        file => file.name
                    )
                );
            }
        }
    );

    // ============================================================
    // INTERCEPT FETCH
    // ============================================================

    const originalFetch =
        window.fetch;

    window.fetch =
        async function (
            resource,
            options
        ) {

            try {

                const url =
                    typeof resource === "string"
                        ? resource
                        : resource.url;

                // ------------------------------------------------
                // AI ASSISTANT REQUEST WITH ATTACHMENTS
                // ------------------------------------------------

                if (
                    selectedFiles.length > 0 &&
                    url &&
                    url.includes(
                        "/api/ai-assistant"
                    ) &&
                    options &&
                    options.body
                ) {

                    let message = "";

                    // --------------------------------------------
                    // READ EXISTING JSON MESSAGE
                    // --------------------------------------------

                    try {

                        if (
                            typeof options.body ===
                            "string"
                        ) {

                            const data =
                                JSON.parse(
                                    options.body
                                );

                            if (
                                data &&
                                typeof data.message ===
                                "string"
                            ) {

                                message =
                                    data.message;
                            }
                        }

                    } catch (jsonError) {

                        console.warn(
                            "EduVision: Could not read JSON body.",
                            jsonError
                        );
                    }

                    // --------------------------------------------
                    // DEFAULT MESSAGE
                    // --------------------------------------------

                    if (
                        !message.trim()
                    ) {

                        message =
                            "Please analyze the attached file(s) and explain the important points clearly.";
                    }

                    // --------------------------------------------
                    // CREATE FORM DATA
                    // --------------------------------------------

                    const formData =
                        new FormData();

                    formData.append(
                        "message",
                        message
                    );

                    selectedFiles.forEach(
                        function (file) {

                            formData.append(
                                "file",
                                file
                            );
                        }
                    );

                    // --------------------------------------------
                    // COPY OPTIONS
                    // --------------------------------------------

                    const newOptions = {
                        ...options,
                        body: formData
                    };

                    // --------------------------------------------
                    // REMOVE CONTENT-TYPE
                    // --------------------------------------------

                    if (
                        newOptions.headers
                    ) {

                        const headers =
                            new Headers(
                                newOptions.headers
                            );

                        headers.delete(
                            "Content-Type"
                        );

                        newOptions.headers =
                            headers;
                    }

                    console.log(
                        "📎 Sending attachments:",
                        selectedFiles.map(
                            file => file.name
                        )
                    );

                    // --------------------------------------------
                    // SEND
                    // --------------------------------------------

                    const response =
                        await originalFetch(
                            resource,
                            newOptions
                        );

                    // --------------------------------------------
                    // CLEAR AFTER SUCCESS
                    // --------------------------------------------

                    if (
                        response.ok
                    ) {

                        removeAllFiles();
                    }

                    return response;
                }

                // ------------------------------------------------
                // NORMAL REQUEST
                // ------------------------------------------------

                return originalFetch(
                    resource,
                    options
                );

            } catch (error) {

                console.error(
                    "❌ Attachment request error:",
                    error
                );

                throw error;
            }
        };

    // ============================================================
    // READY
    // ============================================================

    console.log(
        "✅ EduVision modern attachment system ready."
    );

})();