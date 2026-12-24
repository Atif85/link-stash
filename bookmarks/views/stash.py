from django.contrib.auth.decorators import login_required
from django.http import JsonResponse

from bookmarks.views.utils import _serialize_bookmark, _serialize_folder

from ..models import Folder, Bookmark


# Stash Api
@login_required
def get_stash_data(request):
    # Get the folders and bookmarks
    folders = Folder.objects.filter(user=request.user)
    bookmarks = Bookmark.objects.filter(folder__in=folders)

    # Serialize to lists
    folders_list = []
    for folder in folders:
        folders_list.append(_serialize_folder(folder))

    bookmarks_list = []
    for bookmark in bookmarks:
        bookmarks_list.append(_serialize_bookmark(bookmark))

    return JsonResponse({"folders": folders_list, "bookmarks": bookmarks_list})
