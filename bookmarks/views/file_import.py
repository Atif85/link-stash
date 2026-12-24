from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse


@login_required
def file_import(request):
    if request.method != "POST":
        return render(request, "bookmarks/import.html")

    return JsonResponse(
        {
            "success": True,
        },
        status=201,
    )
