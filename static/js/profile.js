
/* =========================================================
   EDUVISION AI — PROFILE MODULE
   File: static/js/profile.js

   FEATURES:
   - Load profile information from Flask
   - Edit and save profile details
   - Select and preview profile photo
   - Permanently upload profile photo
   - Restore saved photo after refresh
   - Support existing HTML IDs
   - Cancel profile edits
   - Validate image type and size
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // =========================================================
    // API CONFIGURATION
    // =========================================================

    const API_URL = "/api/profile";
    const PHOTO_API_URL = "/api/profile/photo";

    const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

    const ALLOWED_PHOTO_TYPES = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    // =========================================================
    // ELEMENT SELECTOR HELPER
    // =========================================================

    const $ = (...selectors) => {
        for (const selector of selectors) {
            const element = document.querySelector(selector);

            if (element) {
                return element;
            }
        }

        return null;
    };

    // =========================================================
    // PROFILE ELEMENTS
    // =========================================================

    const form = $(
        "#profileForm",
        "#editProfileForm",
        "[data-profile-form]"
    );

    const saveButton = $(
        "#saveProfileBtn",
        "#saveProfile",
        "#saveButton",
        "#saveProfileButton",
        "[data-profile-save]"
    );

    const editButton = $(
        "#editProfileBtn",
        "#editProfile",
        "#editButton",
        "#editProfileButton",
        "[data-profile-edit]"
    );

    const cancelButton = $(
        "#cancelEditBtn",
        "#cancelProfileEdit",
        "#cancelButton",
        "[data-profile-cancel]"
    );

    const statusElement = $(
        "#profileMessage",
        "#profileStatus",
        "#profileToast",
        "#saveMessage",
        "[data-profile-message]"
    );

    // =========================================================
    // PROFILE PHOTO ELEMENTS
    // =========================================================

    const photoInput = $(
        "#profilePhotoInput",
        "#photoInput",
        "#profileImageInput",
        "#avatarUpload",
        "#avatarInput",
        'input[name="photo"]',
        'input[name="profile_photo"]',
        'input[type="file"][accept*="image"]'
    );

    const avatar = $(
        "#profileAvatar",
        "#profilePhoto",
        "#profileImage",
        "#avatarImage",
        "[data-profile-avatar]"
    );

    const photoChooseButton = $(
        "#chooseAvatar",
        "#changePhotoBtn",
        "#profilePhotoBtn",
        "[data-photo-upload]"
    );

    const photoSaveButton = $(
        "#savePhotoBtn",
        "#uploadPhotoBtn",
        "#saveProfilePhoto"
    );

    // =========================================================
    // PROFILE FORM FIELDS
    // =========================================================

    const fields = {
        name: $(
            "#profileNameInput",
            "#editName",
            "#nameInput",
            "#fullName",
            'input[name="name"]'
        ),

        email: $(
            "#profileEmailInput",
            "#editEmail",
            "#emailInput",
            "#email",
            'input[name="email"]'
        ),

        phone: $(
            "#profilePhone",
            "#phoneInput",
            'input[name="phone"]'
        ),

        location: $(
            "#profileLocation",
            "#locationInput",
            'input[name="location"]'
        ),

        education_level: $(
            "#educationLevel",
            "#profileEducation",
            "#education",
            'select[name="education_level"]',
            'input[name="education_level"]'
        ),

        field_of_study: $(
            "#fieldOfStudy",
            "#profileFieldOfStudy",
            'input[name="field_of_study"]'
        ),

        experience_level: $(
            "#experienceLevel",
            "#profileExperience",
            "#experience",
            'select[name="experience_level"]',
            'input[name="experience_level"]'
        ),

        career_goal: $(
            "#careerGoal",
            "#profileCareerGoal",
            'input[name="career_goal"]',
            'textarea[name="career_goal"]'
        ),

        bio: $(
            "#bio",
            "#profileBio",
            'textarea[name="bio"]'
        ),

        skills: $(
            "#profileSkillsInput",
            "#skillsInput",
            "#skills",
            'textarea[name="skills"]',
            'input[name="skills"]'
        )
    };

    // =========================================================
    // STATE
    // =========================================================

    let originalData = {};

    let isEditing = false;
    let isUploadingPhoto = false;
    let isSavingProfile = false;

    let selectedPhoto = null;
    let previewObjectURL = null;
    let savedPhotoFilename = "";

    // =========================================================
    // MESSAGE DISPLAY
    // =========================================================

    function showMessage(message, type = "info") {

        if (!statusElement) {
            console.log(message);
            return;
        }

        statusElement.textContent = message;
        statusElement.dataset.type = type;
        statusElement.hidden = false;

        statusElement.classList.remove(
            "success",
            "error",
            "info"
        );

        statusElement.classList.add(type);
    }

    // =========================================================
    // COMMON HELPERS
    // =========================================================

    function getValue(element) {

        if (!element) {
            return "";
        }

        return String(element.value ?? "").trim();
    }

    function setValue(element, value) {

        if (!element) {
            return;
        }

        if (Array.isArray(value)) {
            element.value = value.join(", ");
        } else {
            element.value = value ?? "";
        }
    }

    function getFormData() {

        const data = {};

        Object.entries(fields).forEach(([key, element]) => {

            if (element) {
                data[key] = getValue(element);
            }

        });

        return data;
    }

    function fillForm(data) {

        Object.entries(fields).forEach(([key, element]) => {

            if (element) {
                setValue(element, data[key] ?? "");
            }

        });
    }

    function updateText(selectors, value) {

        const element = $(...selectors);

        if (!element) {
            return;
        }

        if (Array.isArray(value)) {
            value = value.join(", ");
        }

        element.textContent = value || "Not added yet";
    }

    function getInitials(name) {

        return String(name || "Student")
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join("");
    }

    function getPhotoURL(filename) {

        if (!filename) {
            return "";
        }

        return (
            "/static/uploads/profile_photos/" +
            encodeURIComponent(filename) +
            "?t=" +
            Date.now()
        );
    }

    async function readResponse(response) {

        const contentType =
            response.headers.get("content-type") || "";

        if (contentType.includes("application/json")) {
            return await response.json();
        }

        const responseText = await response.text();

        throw new Error(
            responseText ||
            "The server returned an unexpected response."
        );
    }

    // =========================================================
    // PROFILE PHOTO DISPLAY
    // =========================================================

    function displayPhoto(url) {

        if (!avatar || !url) {
            return;
        }

        avatar.src = url;
        avatar.hidden = false;

        avatar.onerror = () => {
            console.error(
                "Unable to display profile photo:",
                url
            );
        };
    }

    function clearPreviewURL() {

        if (previewObjectURL) {

            URL.revokeObjectURL(previewObjectURL);

            previewObjectURL = null;
        }
    }

    function restoreSavedPhoto() {

        clearPreviewURL();

        selectedPhoto = null;

        if (photoInput) {
            photoInput.value = "";
        }

        if (savedPhotoFilename) {

            displayPhoto(
                getPhotoURL(savedPhotoFilename)
            );
        }
    }

    // =========================================================
    // PHOTO PREVIEW
    // =========================================================

    function previewSelectedPhoto(file) {

        if (!file) {
            return;
        }

        if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {

            showMessage(
                "Please select a JPG, JPEG, PNG, WEBP, or GIF image.",
                "error"
            );

            if (photoInput) {
                photoInput.value = "";
            }

            return;
        }

        if (file.size > MAX_PHOTO_SIZE) {

            showMessage(
                "Profile photo must be 5 MB or smaller.",
                "error"
            );

            if (photoInput) {
                photoInput.value = "";
            }

            return;
        }

        clearPreviewURL();

        selectedPhoto = file;

        previewObjectURL = URL.createObjectURL(file);

        displayPhoto(previewObjectURL);

        showMessage(
            "Photo selected successfully.",
            "success"
        );

        // If a dedicated Save Photo button exists,
        // wait for the user to click it.
        //
        // Otherwise, upload automatically after preview.
        if (!photoSaveButton) {

            uploadProfilePhoto();

        } else {

            showMessage(
                "Photo preview ready. Click Save Photo to upload it.",
                "success"
            );
        }
    }

    // =========================================================
    // PHOTO UPLOAD
    // =========================================================

    async function uploadProfilePhoto() {

        if (isUploadingPhoto) {
            return false;
        }

        if (!selectedPhoto) {

            showMessage(
                "Please select a profile photo first.",
                "error"
            );

            return false;
        }

        isUploadingPhoto = true;

        const button = photoSaveButton;

        const originalButtonText = button
            ? button.textContent
            : "";

        if (button) {

            button.disabled = true;
            button.textContent = "Uploading...";
        }

        try {

            const formData = new FormData();

            formData.append(
                "photo",
                selectedPhoto
            );

            const response = await fetch(
                PHOTO_API_URL,
                {
                    method: "POST",

                    credentials: "same-origin",

                    headers: {
                        "Accept": "application/json"
                    },

                    body: formData
                }
            );

            const result = await readResponse(response);

            if (!response.ok || result.success === false) {

                throw new Error(
                    result.message ||
                    result.error ||
                    "Unable to upload profile photo."
                );
            }

            const filename =
                result.photo_filename ||
                result.filename ||
                result.profile?.photo_filename;

            const photoURL =
                result.photo_url ||
                result.profile?.photo_url;

            if (filename) {

                savedPhotoFilename = filename;

                displayPhoto(
                    getPhotoURL(filename)
                );

            } else if (photoURL) {

                displayPhoto(
                    photoURL +
                    (photoURL.includes("?") ? "&" : "?") +
                    "t=" +
                    Date.now()
                );

            } else {

                await loadProfile(false);
            }

            selectedPhoto = null;

            clearPreviewURL();

            if (photoInput) {
                photoInput.value = "";
            }

            showMessage(
                result.message ||
                "Your profile photo has been saved successfully!",
                "success"
            );

            return true;

        } catch (error) {

            console.error(
                "Profile photo upload error:",
                error
            );

            showMessage(
                error.message ||
                "Could not upload your profile photo. Please try again.",
                "error"
            );

            return false;

        } finally {

            isUploadingPhoto = false;

            if (button) {

                button.disabled = false;

                button.textContent =
                    originalButtonText || "Save Photo";
            }
        }
    }

    // =========================================================
    // RENDER PROFILE
    // =========================================================

    function renderProfile(user = {}, profile = {}) {

        const fullName = user.name || "Student";
        const email = user.email || "";

        updateText(
            [
                "#displayName",
                "#profileDisplayName",
                "#profileFullName"
            ],
            fullName
        );

        updateText(
            [
                "#displayEmail",
                "#profileDisplayEmail",
                "#profileEmail"
            ],
            email
        );

        updateText(
            [
                "#displayPhone",
                "#profileDisplayPhone"
            ],
            profile.phone
        );

        updateText(
            [
                "#displayLocation",
                "#profileDisplayLocation"
            ],
            profile.location
        );

        updateText(
            [
                "#displayEducation",
                "#profileDisplayEducation"
            ],
            profile.education_level
        );

        updateText(
            [
                "#displayFieldOfStudy",
                "#profileDisplayField"
            ],
            profile.field_of_study
        );

        updateText(
            [
                "#displayCareerGoal",
                "#profileDisplayCareerGoal"
            ],
            profile.career_goal
        );

        updateText(
            [
                "#displaySkills",
                "#profileDisplaySkills"
            ],
            profile.skills
        );

        updateText(
            [
                "#profileAvatarName",
                "#avatarName"
            ],
            fullName
        );

        updateText(
            [
                "#profileInitials",
                "#avatarInitials"
            ],
            getInitials(fullName) || "U"
        );

        const filename =
            profile.photo_filename ||
            user.photo_filename ||
            "";

        if (filename) {

            savedPhotoFilename = filename;

            if (!selectedPhoto) {

                displayPhoto(
                    profile.photo_url ||
                    getPhotoURL(filename)
                );
            }

        } else if (!selectedPhoto) {

            savedPhotoFilename = "";
        }
    }

    // =========================================================
    // EDIT MODE
    // =========================================================

    function setEditing(enabled) {

        isEditing = enabled;

        Object.entries(fields).forEach(([key, element]) => {

            if (!element) {
                return;
            }

            // Email is not updated by the current Flask API.
            if (key === "email") {
                element.disabled = true;
                return;
            }

            element.disabled = !enabled;
        });

        if (editButton) {
            editButton.hidden = enabled;
        }

        if (saveButton) {
            saveButton.hidden = !enabled;
        }

        if (cancelButton) {
            cancelButton.hidden = !enabled;
        }

        document.querySelectorAll("[data-profile-view]")
            .forEach(element => {
                element.hidden = enabled;
            });

        document.querySelectorAll("[data-profile-edit-fields]")
            .forEach(element => {
                element.hidden = !enabled;
            });
    }

    // =========================================================
    // LOAD PROFILE
    // =========================================================

    async function loadProfile(showErrors = true) {

        try {

            const response = await fetch(
                API_URL,
                {
                    method: "GET",

                    headers: {
                        "Accept": "application/json"
                    },

                    credentials: "same-origin",

                    cache: "no-store"
                }
            );

            const result = await readResponse(response);

            if (!response.ok || result.success === false) {

                throw new Error(
                    result.message ||
                    result.error ||
                    "Unable to load profile."
                );
            }

            const user = result.user || {};
            const profile = result.profile || {};

            originalData = {
                name: user.name || "",
                email: user.email || "",
                phone: profile.phone || "",
                location: profile.location || "",
                bio: profile.bio || "",
                education_level: profile.education_level || "",
                field_of_study: profile.field_of_study || "",
                experience_level: profile.experience_level || "",
                career_goal: profile.career_goal || "",
                skills: profile.skills || ""
            };

            fillForm(originalData);

            renderProfile(user, profile);

            setEditing(false);

            return true;

        } catch (error) {

            console.error(
                "Profile loading error:",
                error
            );

            if (showErrors) {

                showMessage(
                    error.message ||
                    "Could not load your profile. Please try again.",
                    "error"
                );
            }

            return false;
        }
    }

    // =========================================================
    // SAVE PROFILE DETAILS
    // =========================================================

    async function saveProfile(event) {

        if (event) {
            event.preventDefault();
        }

        if (!isEditing || isSavingProfile) {
            return;
        }

        isSavingProfile = true;

        const originalButtonText = saveButton
            ? saveButton.textContent
            : "";

        if (saveButton) {

            saveButton.disabled = true;
            saveButton.textContent = "Saving...";
        }

        try {

            const payload = getFormData();

            const response = await fetch(
                API_URL,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },

                    credentials: "same-origin",

                    body: JSON.stringify(payload)
                }
            );

            const result = await readResponse(response);

            if (!response.ok || result.success === false) {

                throw new Error(
                    result.message ||
                    result.error ||
                    "Unable to save profile."
                );
            }

            const user = result.user || {
                name: payload.name,
                email: originalData.email
            };

            const profile = result.profile || payload;

            originalData = {
                name: user.name || payload.name || "",
                email: user.email || originalData.email || "",
                phone: profile.phone || payload.phone || "",
                location: profile.location || payload.location || "",
                bio: profile.bio || payload.bio || "",
                education_level:
                    profile.education_level ||
                    payload.education_level ||
                    "",
                field_of_study:
                    profile.field_of_study ||
                    payload.field_of_study ||
                    "",
                experience_level:
                    profile.experience_level ||
                    payload.experience_level ||
                    "",
                career_goal:
                    profile.career_goal ||
                    payload.career_goal ||
                    "",
                skills: profile.skills || payload.skills || ""
            };

            fillForm(originalData);

            renderProfile(user, profile);

            setEditing(false);

            showMessage(
                result.message ||
                "Your profile has been saved successfully!",
                "success"
            );

        } catch (error) {

            console.error(
                "Profile saving error:",
                error
            );

            showMessage(
                error.message ||
                "Could not save your profile.",
                "error"
            );

        } finally {

            isSavingProfile = false;

            if (saveButton) {

                saveButton.disabled = false;

                saveButton.textContent =
                    originalButtonText || "Save Changes";
            }
        }
    }

    // =========================================================
    // CANCEL EDITING
    // =========================================================

    function cancelEditing() {

        fillForm(originalData);

        setEditing(false);

        restoreSavedPhoto();

        showMessage(
            "Your unsaved changes have been cancelled.",
            "info"
        );
    }

    // =========================================================
    // PHOTO INPUT EVENT
    // =========================================================

    if (photoInput) {

        photoInput.addEventListener("change", event => {

            const file = event.target.files?.[0];

            if (file) {
                previewSelectedPhoto(file);
            }
        });

    } else {

        console.warn(
            "Profile photo input not found. Check the HTML input ID."
        );
    }

    // =========================================================
    // CHOOSE PHOTO BUTTON
    // =========================================================

    if (photoChooseButton && photoInput) {

        photoChooseButton.addEventListener("click", event => {

            event.preventDefault();

            if (!isUploadingPhoto) {
                photoInput.click();
            }
        });
    }

    // =========================================================
    // SAVE PHOTO BUTTON
    // =========================================================

    if (photoSaveButton) {

        photoSaveButton.addEventListener("click", event => {

            event.preventDefault();

            uploadProfilePhoto();
        });
    }

    // =========================================================
    // PROFILE FORM EVENTS
    // =========================================================

    if (form) {

        form.addEventListener(
            "submit",
            saveProfile
        );
    }

    if (editButton) {

        editButton.addEventListener("click", event => {

            event.preventDefault();

            originalData = getFormData();

            setEditing(true);
        });
    }

    if (cancelButton) {

        cancelButton.addEventListener("click", event => {

            event.preventDefault();

            cancelEditing();
        });
    }

    if (saveButton && !form) {

        saveButton.addEventListener(
            "click",
            saveProfile
        );
    }

    // =========================================================
    // CLEANUP
    // =========================================================

    window.addEventListener("beforeunload", () => {

        clearPreviewURL();
    });

    // =========================================================
    // INITIALIZE PROFILE
    // =========================================================

    loadProfile();

    console.log(
        "EduVision AI Profile Module Initialized"
    );

});
