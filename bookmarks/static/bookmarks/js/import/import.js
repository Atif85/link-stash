import { request } from "../api.js";

document.addEventListener("DOMContentLoaded", () => {
    initImport();
});

function initImport() {
    const importForm = document.getElementById("import-form");
    const fileInput = document.getElementById("bookmark-file");
    const dropzone = document.getElementById("dropzone");
    const fileTitle = document.getElementById("file-title");
    const fileHint = document.getElementById("file-hint");
    const submitButton = document.getElementById("import-submit-btn");
    const errorMessage = document.getElementById("import-error");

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

    // File dropped out of zone
    window.addEventListener("dragover", (event) => {
        event.preventDefault();
        if (!dropzone.contains(event.target))
            event.dataTransfer.dropEffect = "none";
    });

    window.addEventListener("drop", (e) => e.preventDefault());

    function dragStart(event) {
        event.preventDefault();
        dropzone.classList.add("is-dragging");
    }

    function dragStop(event) {
        event.preventDefault();
        dropzone.classList.remove("is-dragging");
    }

    function setFile(fileToSet) {
        errorMessage.classList.add("d-none");
        errorMessage.textContent = "";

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
            errorMessage.classList.remove("d-none");
            errorMessage.textContent =
                "Please choose a valid file export (html/json).";

            fileInput.value = "";
            setFile(null);
            return;
        }

        // Validate file size
        if (fileToSet.size > maxFileSize) {
            errorMessage.classList.remove("d-none");
            errorMessage.textContent = "Maximum allowed file size is 10MB.";

            fileInput.value = "";
            setFile(null);
            return;
        }

        submitButton.disabled = false;

        fileTitle.textContent = fileToSet.name;
        fileHint.textContent = `Size: ${(fileToSet.size / 1024).toFixed(0)} KB`;

        selectedFile = fileToSet;
    }

    function onSubmit(event) {
        event.preventDefault();
        if (!selectedFile) return;

        console.log(`Submitting file: "${selectedFile.name}".`);
        submitButton.disabled = true;

        const formData = new FormData();
        formData.append("bookmark-file", selectedFile);

        request("/import/", "POST", formData).then((data) => {
            if (data.success) {
                console.log(`Succesfully submitted file: "${selectedFile.name}".`)
            } else {

            }
        });
    }
}
