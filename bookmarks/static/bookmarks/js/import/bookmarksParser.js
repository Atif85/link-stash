export async function parseBookmarks(file) {
    const rawText = await file.text();

    const doc = new DOMParser().parseFromString(rawText, "text/html");

    // Get the root DL
    const rootDL = doc.querySelector("dl");
    if (!rootDL) {
        return {};
    }

    let folderCount = 0;
    let bookmarkCount = 0;

    const tree = parseDL(rootDL);

    return tree;
}

function parseDL(dlElement) {
    const folders = [];
    const bookmarks = [];

    const children = Array.from(dlElement.children);

    for (let i = 0; i < children.length; i++) {
        const childEl = children[i];

        // If child is DT
        if (childEl.tagName === "DT") {
            const h3 = childEl.querySelector("h3");
            const a = childEl.querySelector("a");

            if (h3) {
                // Folder Case
                console.log(`Folder: ${h3.innerText}`);
            } else if (a) {
                // Bookmark Case
                console.log(`Bookmark: ${a.innerText}`);
            }
        }
    }
    return {};
}
