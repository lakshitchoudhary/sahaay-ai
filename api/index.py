"""Vercel ASGI entry point."""

import os

os.environ["SAHAAY_HOSTED"] = "1"
from app import app as app
