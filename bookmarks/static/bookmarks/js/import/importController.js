import {
    renderUploadView,
    renderLoadingView,
    displayError,
    renderPreviewView,
} from "./importRenderer.js";
import { parseBookmarks } from "./bookmarksParser.js";

document.addEventListener("DOMContentLoaded", () => {
    initImport();

    // File dropped out of zone
    window.addEventListener("dragover", (event) => {
        event.preventDefault();
        const dropzone = document.getElementById("dropzone");
        if (!dropzone || !dropzone.contains(event.target)) {
            event.dataTransfer.dropEffect = "none";
        }
    });

    window.addEventListener("drop", (e) => e.preventDefault());
});

function initImport(previousFile = null) {
    // Render Default View
    renderUploadView();

    const importForm = document.getElementById("import-form");
    const fileInput = document.getElementById("bookmark-file");
    const dropzone = document.getElementById("dropzone");
    const fileTitle = document.getElementById("file-title");
    const fileHint = document.getElementById("file-hint");
    const submitButton = document.getElementById("submit-import-btn");

    const maxFileSize = 10 * 1024 * 1024; // 10 MB

    let selectedFile = null;

    importForm.addEventListener("submit", onSubmit);

    // File input form regular browse
    fileInput.addEventListener("change", () => {
        setFile(fileInput.files[0]);
    });

    // --- Drag-Dropping Files ---
    dropzone.addEventListener("dragenter", dragStart);
    dropzone.addEventListener("dragover", (e) => e.preventDefault());

    dropzone.addEventListener("dragleave", dragStop);

    // File dropped on zone
    dropzone.addEventListener("drop", (event) => {
        dragStop(event);
        setFile(event.dataTransfer.files[0]);
    });

    if (previousFile) {
        setFile(previousFile);
    }

    function dragStart(event) {
        event.preventDefault();
        dropzone.classList.add("is-dragging");
    }

    function dragStop(event) {
        event.preventDefault();
        dropzone.classList.remove("is-dragging");
    }

    function setFile(fileToSet) {
        displayError("");

        if (!fileToSet) {
            fileTitle.textContent = "Drop file here";
            fileHint.textContent = "or choose file from device";

            dropzone.classList.remove("has-file");
            submitButton.disabled = true;

            selectedFile = null;
            return;
        }

        const fileName = fileToSet.name.toLowerCase();

        // Validate file extention
        if (!(fileName.endsWith(".html") || fileName.endsWith(".json"))) {
            displayError("Please choose a valid file export (html/json).");

            fileInput.value = "";
            setFile(null);
            return;
        }

        // Validate file size
        if (fileToSet.size > maxFileSize) {
            displayError("Maximum allowed file size is 10MB.");

            fileInput.value = "";
            setFile(null);
            return;
        }

        submitButton.disabled = false;
        dropzone.classList.add("has-file");

        fileTitle.textContent = fileToSet.name;
        fileHint.textContent = `Size: ${(fileToSet.size / 1024).toFixed(0)} KB`;

        selectedFile = fileToSet;
    }

    async function onSubmit(event) {
        event.preventDefault();
        if (!selectedFile) return;
        submitButton.disabled = true;

        // Render loading spinner
        renderLoadingView();

        // Parse bookmark file
        const result = await parseBookmarks(selectedFile);

        // Render Preview and hook events
        initPreview(result, selectedFile);
    }
}

function initPreview(result, selectedFile) {
    const parsedTree = result.tree;
    const stats = result.stats;

    console.log(result);

    renderPreviewView(
        stats.bookmarkCount,
        stats.folderCount,
        selectedFile.name,
    );

    const cancelButton = document.getElementById("cancel-import-btn");
    const confirmButton = document.getElementById("confirm-import-btn");

    cancelButton.addEventListener("click", () => {
        // Re init and pass the previous file
        initImport(selectedFile);
    });

    confirmButton.addEventListener("click", () => {
        // Make Http req
    });
}
