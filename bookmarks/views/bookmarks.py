import json
from django.contrib.auth.decorators import login_required
from django.http import HttpResponseNotAllowed, JsonResponse

from bookmarks.views.utils import _serialize_bookmark, _validate_bookmark_input
from ..models import Folder, Bookmark


@login_required
def create_bookmark(request):
    if request.method != "POST":
        return HttpResponseNotAllowed(["POST"])

    # Parse Json
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "error": "Invalid Json"}, status=400)

    try:
        user = request.user

        cleaned, errors = _validate_bookmark_input(data, isEdit=False)
        if errors:
            return JsonResponse({"success": False, "errors": errors}, status=400)

        # Get parent folder
        parent_folder = Folder.objects.filter(
            id=cleaned["folder_id"], user=user
        ).first()
        if not parent_folder:
            return JsonResponse(
                {"success": False, "errors": {"folder": "Parent folder id not found."}},
                status=404,
            )

        # Create new bookmark
        new_bookmark = Bookmark.objects.create(
            title=cleaned["title"],
            url=cleaned["url"],
            folder=parent_folder,
        )

        # Update child_order of parent folder
        if parent_folder.children_order is None:
            parent_folder.children_order = []

        bookmark_identifier = f"b_{new_bookmark.id}"

        parent_folder.children_order.append(bookmark_identifier)
        parent_folder.save()

        return JsonResponse(
            {
                "success": True,
                "bookmark": _serialize_bookmark(new_bookmark),
            },
            status=201,
        )

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)


@login_required
def edit_bookmark(request, bookmark_id):
    if request.method != "PATCH":
        return HttpResponseNotAllowed(["PATCH"])

    # Parse Json
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "error": "Invalid Json"}, status=400)

    try:
        user = request.user

        cleaned, errors = _validate_bookmark_input(data, isEdit=True)
        if errors:
            return JsonResponse({"success": False, "errors": errors}, status=400)

        folder_id = cleaned["folder_id"]
        new_folder_id = cleaned["new_folder_id"]

        # Find the bookmark
        bookmark = Bookmark.objects.filter(
            id=bookmark_id,
            folder__id=folder_id,
            folder__user=user,
        ).first()

        if not bookmark:
            return JsonResponse(
                {"success": False, "errors": {"bookmark": "Bookmark not found."}},
                status=404,
            )

        # Check if parent folder was changed.
        if folder_id != new_folder_id:
            old_parent_folder = Folder.objects.filter(id=folder_id, user=user).first()

            new_parent_folder = Folder.objects.filter(
                id=new_folder_id, user=user
            ).first()

            if not old_parent_folder or not new_parent_folder:
                return JsonResponse(
                    {"success": False, "errors": {"folder": "Folder not found."}},
                    status=404,
                )

            bookmark_identifier = f"b_{bookmark_id}"

            # Remove bookmark from old parent folder's children_order
            if old_parent_folder.children_order:
                # Rebuild whole list to remove any duplicates too
                old_parent_folder.children_order = [
                    child_id
                    for child_id in old_parent_folder.children_order
                    if child_id != bookmark_identifier
                ]
                old_parent_folder.save()

            # Add bookmark to new parent folder's children_order
            if new_parent_folder.children_order is None:
                new_parent_folder.children_order = []
            new_parent_folder.children_order.append(bookmark_identifier)
            new_parent_folder.save()

        bookmark.title = cleaned["title"]
        bookmark.url = cleaned["url"]
        bookmark.folder_id = new_folder_id
        bookmark.save()

        return JsonResponse(
            {
                "success": True,
                "bookmark": _serialize_bookmark(bookmark),
            },
            status=200,
        )

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)


@login_required
def delete_bookmark(request, bookmark_id):
    if request.method != "DELETE":
        return HttpResponseNotAllowed(["DELETE"])

    try:
        user = request.user

        bookmark = Bookmark.objects.filter(
            id=bookmark_id,
            folder__user=user,
        ).first()

        if not bookmark:
            return JsonResponse(
                {"success": False, "errors": {"bookmark": "Bookmark not found."}},
                status=404,
            )

        folder = bookmark.folder
        bookmark_identifier = f"b_{bookmark.id}"

        bookmark.delete()

        # Remove bookmark from its folder's children_order
        if folder.children_order:
            folder.children_order = [
                child_id
                for child_id in folder.children_order
                if child_id != bookmark_identifier
            ]
            folder.save()

        return JsonResponse({"success": True}, status=200)

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)
