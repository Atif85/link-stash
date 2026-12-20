export async function parseBookmarks(file) {
    const rawText = await file.text();

    const doc = new DOMParser().parseFromString(rawText, "text/html");

    // Get the root DL
    const rootDL = doc.querySelector("dl");
    if (!rootDL) {
        return {
            tree: [],
            stats: {
                folderCount: 0,
                bookmarkCount: 0,
            },
        };
    }

    let folderCount = 0;
    let bookmarkCount = 0;

    const parsedTree = parseDL(rootDL);

    function parseDL(dlElement) {
        const tree = [];

        const children = Array.from(dlElement.children);

        for (let i = 0; i < children.length; i++) {
            const childEl = children[i];

            // If child is DT
            if (childEl.tagName === "DT") {
                const h3 = childEl.querySelector(":scope > h3");
                const a = childEl.querySelector(":scope > a");

                if (h3) {
                    // Folder Case
                    //console.log(`Folder: ${h3.innerText}`);

                    let folderDL = childEl.querySelector("DL");

                    // Check next siblings until we find the matching <DL>
                    if (!folderDL) {
                        let next = childEl.nextElementSibling;
                        while (next && next.tagName !== "DT") {
                            if (next.tagName === "DL") {
                                folderDL = next;
                                break;
                            }
                            next = next.nextElementSibling;
                        }
                    }

                    if (folderDL) {
                        const childTree = parseDL(folderDL);
                        folderCount++;
                        tree.push({
                            type: "f",
                            name: h3.textContent.trim(),
                            children: childTree,
                        });
                    }
                } else if (a) {
                    // Bookmark Case
                    //console.log(`Bookmark: ${a.innerText}`);
                    bookmarkCount++;
                    tree.push({
                        type: "b",
                        title: a.textContent.trim() || a.href,
                        url: a.href,
                        favicon_url: a.getAttribute("ICON_URI") || null,
                    });
                }
            }
        }
        return tree;
    }

    return {
        tree: parsedTree,
        stats: {
            folderCount: folderCount,
            bookmarkCount: bookmarkCount,
        },
    };
}
