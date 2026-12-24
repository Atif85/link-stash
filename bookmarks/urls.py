from django.urls import path

from .views import pages, auth, bookmarks, folders, stash, file_import

urlpatterns = [
    path("", pages.index, name="index"),
    path("import/", file_import.file_import, name="import"),

    # Api
    path("api/stash/", stash.get_stash_data, name="stash_data"),
    
    path("api/bookmarks/create/", bookmarks.create_bookmark, name="create_bookmark"),
    path(
        "api/bookmarks/edit/<int:bookmark_id>/",
        bookmarks.edit_bookmark,
        name="edit_bookmark",
    ),
    path(
        "api/bookmarks/delete/<int:bookmark_id>/",
        bookmarks.delete_bookmark,
        name="delete_bookmark",
    ),

    path("api/folders/create/", folders.create_folder, name="create_folder"),
    path("api/folders/edit/<int:folder_id>/", folders.edit_folder, name="edit_folder"),
    path(
        "api/folders/delete/<int:folder_id>/", folders.delete_folder, name="delete_folder"
    ),

    # Auth
    path("login", auth.login_view, name="login"),
    path("logout", auth.logout_view, name="logout"),
    path("register", auth.register_view, name="register"),
]
