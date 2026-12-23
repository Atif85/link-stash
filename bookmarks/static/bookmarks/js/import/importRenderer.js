import { escapeHtml } from "../utils/uiHelpers.js";

function getViewContainer() {
    return document.getElementById("import-view-container");
}

export function renderUploadView() {
    const container = getViewContainer();

    container.innerHTML = `
        <h2 class="text-center fw-bold mb-2">Import Bookmarks</h2>
        <p class="text-center text-muted mb-4">Upload a bookmark export file</p>

        <form id="import-form" novalidate>
            <label for="bookmark-file" id="dropzone" class="dropzone w-100 mb-3">
                <input 
                    id="bookmark-file" 
                    name="bookmark-file" 
                    type="file" 
                    accept=".html,text/html,.json"
                    class="visually-hidden"
                />
                <i class="bi bi-cloud-upload fs-1 mb-2" aria-hidden="true"></i>
                <span id="file-title" class="fw-semibold mb-1">Drop file here</span>
                <span id="file-hint" class="text-muted small mb-3">or choose file from device</span>
                <span class="btn btn-outline-light btn-sm">Browse files</span>
            </label>

            <div id="import-error" class="alert alert-danger py-2 mb-3 d-none" role="alert"></div>

            <button
                id="submit-import-btn"
                type="submit"
                class="btn btn-primary w-100 fw-semibold mb-3"
                disabled
            >
                <i class="bi bi-upload me-3"></i>
                Import bookmarks
            </button>
        </form>
    `;
}

export function renderLoadingView(
    title = "Processing...",
    subtitle = "Please wait a moment",
) {
    const container = getViewContainer();
    container.innerHTML = `
        <div class="text-center py-5">
            <div
                class="spinner-border text-primary mb-5" 
                role="status" style="border-width: 0.6rem; width: 6rem; height: 6rem;">
            </div>
            <h4 class="fw-bold mb-1">${title}</h4>
            <p class="text-muted small mb-0">${subtitle}</p>
        </div>
    `;
}

export function renderPreviewView(
    bookmarkCount = 0,
    folderCount = 0,
    fileName = "",
) {
    const container = getViewContainer();
    container.innerHTML = `
    <div class="text-center">
        <i
            class="bi bi-check-circle text-success"
            style="font-size: 4rem"
        ></i>

        <h4 class="fw-bold mb-1">Ready to import</h4>
        <p class="fw-semibold text-muted text-truncate mb-4">
            Source: <strong>${escapeHtml(fileName) || "Uploaded file"}</strong>
        </p>

        <div class="row g-2 mb-3">
            <div class="col-6">
                <div class="border rounded px-3 py-4 bg-body-tertiary">
                    <span class="d-block fs-2 fw-bold text-primary">
                        ${bookmarkCount}
                    </span>
                    <span class="fw-semibold text-muted">
                        Bookmarks
                    </span>
                </div>
            </div>
            <div class="col-6">
                <div class="border rounded px-3 py-4 bg-body-tertiary">
                    <span class="d-block fs-2 fw-bold text-primary">
                        ${folderCount}
                    </span>
                    <span class="fw-semibold text-muted">
                        Folders
                    </span>
                </div>
            </div>
        </div>

        <div
            id="import-error"
            class="alert alert-danger py-2 mb-3 d-none"
            role="alert"
        ></div>

        <div class="d-flex gap-2">
            <button
                id="cancel-import-btn"
                class="btn btn-outline-secondary w-50 fw-semibold"
            >
                Cancel
            </button>
            <button
                id="confirm-import-btn"
                class="btn btn-primary w-50 fw-semibold"
            >
                <i class="bi bi-download me-1"></i> Confirm & Save
            </button>
        </div>
    </div>
    `;
}

// Helper for displaying errors
export function displayError(message) {
    const errorElement = document.getElementById("import-error");
    if (!errorElement) return;

    if (message) {
        errorElement.classList.remove("d-none");
        errorElement.textContent = message;
    } else {
        errorElement.classList.add("d-none");
        errorElement.textContent = "";
    }
}
