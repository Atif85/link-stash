# LinkStash

LinkStash is a Django bookmark manager for organizing links in folders. It includes account registration and login, a responsive dark interface, and separate views for folders and bookmarks.

## Features

- Create, rename, move, and delete folders
- Create, edit, move, and delete bookmarks
- Search bookmarks by title or URL
- View website favicons for saved links
- Import HTML bookmark exports through the import page (in-progress)

## Requirements

- Python 3.12 or newer
- Django 6.1
- django-browser-reload

## Running Locally

```powershell
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Open `http://127.0.0.1:8000/` and register a new account.
