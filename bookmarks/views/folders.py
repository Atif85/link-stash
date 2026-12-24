import json
from django.contrib.auth.decorators import login_required
from django.http import HttpResponseNotAllowed, JsonResponse

from bookmarks.views.utils import _serialize_folder, _validate_folder_input

from ..models import Folder


@login_required
def create_folder(request):
    if request.method != "POST":
        return HttpResponseNotAllowed(["POST"])

    # Parse Json
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "error": "Invalid Json"}, status=400)

    try:
        user = request.user

        cleaned, errors = _validate_folder_input(data, isEdit=False)
        if errors:
            return JsonResponse({"success": False, "errors": errors}, status=400)

        # Get parent folder
        parent_folder = Folder.objects.filter(
            id=cleaned["parent_id"], user=user
        ).first()
        if not parent_folder:
            return JsonResponse(
                {"success": False, "errors": {"folder": "Parent folder id not found."}},
                status=404,
            )

        # Create new folder
        new_folder = Folder.objects.create(
            name=cleaned["name"], user=user, parent=parent_folder
        )
        new_folder.save()

        # Update child_order of parent folder
        if parent_folder.children_order is None:
            parent_folder.children_order = []

        folder_identifier = f"f_{new_folder.id}"

        parent_folder.children_order.append(folder_identifier)
        parent_folder.save()

        return JsonResponse(
            {
                "success": True,
                "folder": _serialize_folder(new_folder),
            },
            status=201,
        )

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)


@login_required
def edit_folder(request, folder_id):
    if request.method != "PATCH":
        return HttpResponseNotAllowed(["PATCH"])

    # Parse Json
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({"success": False, "error": "Invalid Json"}, status=400)

    try:
        user = request.user

        cleaned, errors = _validate_folder_input(data, isEdit=True)
        if errors:
            return JsonResponse({"success": False, "errors": errors}, status=400)

        parent_id = cleaned["parent_id"]
        new_parent_id = cleaned["new_parent_id"]

        # Find the folder
        folder = Folder.objects.filter(
            id=folder_id,
            parent__id=parent_id,
            user=user,
        ).first()

        if not folder:
            return JsonResponse(
                {"success": False, "errors": {"folder": "Folder not found."}},
                status=404,
            )

        if "children_order" in cleaned:
            folder.children_order = cleaned["children_order"]

        # Prevent editing name or parent of root folder
        if folder.parent is not None and folder.name != "Root":
            # Check if parent folder was changed.
            if parent_id != new_parent_id and new_parent_id != folder_id:
                old_parent_folder = Folder.objects.filter(
                    id=parent_id, user=user
                ).first()

                new_parent_folder = Folder.objects.filter(
                    id=new_parent_id, user=user
                ).first()

                if not old_parent_folder or not new_parent_folder:
                    return JsonResponse(
                        {
                            "success": False,
                            "errors": {"folder": "Parent folder not found."},
                        },
                        status=404,
                    )

                folder_identifier = f"f_{folder_id}"

                # Remove folder from old parent folder's children_order
                if old_parent_folder.children_order:
                    # Rebuild whole list to remove any duplicates too
                    old_parent_folder.children_order = [
                        child_id
                        for child_id in old_parent_folder.children_order
                        if child_id != folder_identifier
                    ]
                    old_parent_folder.save()

                # Add bookmark to new parent folder's children_order
                if new_parent_folder.children_order is None:
                    new_parent_folder.children_order = []
                new_parent_folder.children_order.append(folder_identifier)
                new_parent_folder.save()

                # Update parent folder
                folder.parent = new_parent_folder

            folder.name = cleaned["name"]

        folder.save()

        return JsonResponse(
            {
                "success": True,
                "folder": _serialize_folder(folder),
            },
            status=200,
        )

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)


@login_required
def delete_folder(request, folder_id):
    if request.method != "DELETE":
        return HttpResponseNotAllowed(["DELETE"])

    try:
        user = request.user

        folder = Folder.objects.filter(
            id=folder_id,
            user=user,
        ).first()

        if not folder:
            return JsonResponse(
                {"success": False, "errors": {"folder": "Folder not found."}},
                status=404,
            )

        # Prevent deletion of root folder
        if folder.parent is None and folder.name == "Root":
            return JsonResponse(
                {
                    "success": False,
                    "errors": {"folder": "Cannot delete the root folder."},
                },
                status=400,
            )

        parent_folder = folder.parent
        folder_identifier = f"f_{folder.id}"

        folder.delete()

        # Remove bookmark from its folder's children_order
        if parent_folder.children_order:
            parent_folder.children_order = [
                child_id
                for child_id in parent_folder.children_order
                if child_id != folder_identifier
            ]
            parent_folder.save()

        return JsonResponse({"success": True}, status=200)

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=500)
