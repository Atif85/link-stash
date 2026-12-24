def _validate_bookmark_input(data, isEdit):
    title_input = data.get("title", "").strip()
    url_input = data.get("url", "").strip()
    folder_id = data.get("folder_id")

    if not url_input:
        return None, {"url": "URL is required."}

    if not folder_id:
        return None, {"folder": "FolderId is required."}

    # If no title was given, use url as title
    if not title_input:
        title_input = url_input

    # Parse url
    if not url_input.startswith(("http://", "https://")):
        url_input = f"https://{url_input}"

    cleaned_data = {
        "title": title_input,
        "url": url_input,
        "folder_id": folder_id,
    }

    if isEdit:
        new_folder_id = data.get("new_folder_id")
        if not new_folder_id:
            new_folder_id = folder_id
        cleaned_data["new_folder_id"] = new_folder_id

    return cleaned_data, None


def _serialize_bookmark(bookmark):
    return {
        "id": bookmark.id,
        "title": bookmark.title,
        "url": bookmark.url,
        "folder_id": bookmark.folder_id,
        "created_at": bookmark.created_at,
    }


def _validate_folder_input(data, isEdit):
    name_input = data.get("name", "").strip()
    parent_id = data.get("parent_id")

    if not name_input:
        return None, {"name": "Name is required."}

    if not parent_id:
        return None, {"parent": "ParentId is required."}

    cleaned_data = {
        "name": name_input,
        "parent_id": parent_id,
    }

    if isEdit:
        new_parent_id = data.get("new_parent_id")
        if not new_parent_id:
            new_parent_id = parent_id
        cleaned_data["new_parent_id"] = new_parent_id

        children_order = data.get("children_order")
        if children_order is not None:
            cleaned_data["children_order"] = children_order

    return cleaned_data, None


def _serialize_folder(folder):
    return {
        "id": folder.id,
        "name": folder.name,
        "parent_id": folder.parent_id,
        "children_order": folder.children_order,
    }
