const failedDomains = new Set();

const DDG_PLACEHOLDER_SIZE = 48;

export function createFaviconElement(url, size, fallbackIconClass) {
    return createFallbackIcon(fallbackIconClass);
    const domain = getDomain(url);

    if (!domain || failedDomains.has(domain)) {
        return createFallbackIcon(fallbackIconClass);
    }

    const imgEl = document.createElement("img");
    imgEl.width = size;
    imgEl.height = size;
    imgEl.loading = "lazy";
    imgEl.alt = "";
    imgEl.className = "flex-shrink-0";

    const useFallback = () => {
        failedDomains.add(domain);
        imgEl.replaceWith(createFallbackIcon(fallbackIconClass));
    };

    imgEl.onerror = useFallback;
    imgEl.onload = () => {
        if (
            imgEl.naturalWidth === DDG_PLACEHOLDER_SIZE &&
            imgEl.naturalHeight === DDG_PLACEHOLDER_SIZE
        ) {
            useFallback();
        }
    };

    imgEl.src = `https://icons.duckduckgo.com/ip3/${domain}.ico`;

    return imgEl;
}

function getDomain(url) {
    try {
        return new URL(url).hostname;
    } catch {
        return null;
    }
}

function createFallbackIcon(iconClass) {
    const iconEl = document.createElement("i");
    iconEl.className = iconClass;
    return iconEl;
}

export function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

export function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

export function getFolderPath(folder, folders) {
    if (!folder || !folders) return "";

    let locationPath = "";
    let currentFolder = folder;

    while (currentFolder.parent_id !== null) {
        locationPath =
            currentFolder.name +
            (locationPath === "" ? "" : `/${locationPath}`);
        currentFolder = folders.find((f) => {
            return f.id === currentFolder.parent_id;
        });
    }

    if (!locationPath) {
        locationPath = "Root:";
    }

    return locationPath;
}
