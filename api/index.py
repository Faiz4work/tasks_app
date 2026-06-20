"""Vercel serverless entry point for the Django backend.

Vercel's @vercel/python runtime imports the `app` callable from this file
and runs it as a WSGI application. We add the backend package to sys.path
so `taskproject` and `tasks` import cleanly.
"""
import os
import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent / "backend"
sys.path.insert(0, str(BACKEND_DIR))

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "taskproject.settings")

from taskproject.wsgi import application  # noqa: E402

# Vercel looks for a module-level `app` (WSGI callable).
app = application
