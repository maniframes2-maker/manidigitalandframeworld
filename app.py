"""
Aureline Frames — backend
=========================
A minimal Flask server that:
  1. Serves the static site (index.html, style.css, script.js)
  2. Accepts contact-form submissions at POST /api/contact
     and appends them to submissions.json

Run it:
    pip install flask --break-system-packages   # if needed
    python app.py

Then open:  http://127.0.0.1:5000
"""

import json
import re
from datetime import datetime
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
SUBMISSIONS_FILE = BASE_DIR / "submissions.json"
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

app = Flask(__name__, static_folder=str(BASE_DIR), static_url_path="")


# ---------------------------------------------------------------------------
# Static site routes
# ---------------------------------------------------------------------------
@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")


@app.route("/<path:filename>")
def static_files(filename):
    # Only serve known asset types from this folder — keeps the backend
    # from accidentally exposing submissions.json or app.py itself.
    allowed = {".css", ".js", ".svg", ".png", ".jpg", ".jpeg", ".ico"}
    if Path(filename).suffix.lower() not in allowed:
        return jsonify({"error": "Not found"}), 404
    return send_from_directory(BASE_DIR, filename)


# ---------------------------------------------------------------------------
# Contact form API
# ---------------------------------------------------------------------------
def load_submissions():
    if SUBMISSIONS_FILE.exists():
        try:
            return json.loads(SUBMISSIONS_FILE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return []
    return []


def save_submission(entry: dict):
    submissions = load_submissions()
    submissions.append(entry)
    SUBMISSIONS_FILE.write_text(
        json.dumps(submissions, indent=2, ensure_ascii=False), encoding="utf-8"
    )


@app.route("/api/contact", methods=["POST"])
def contact():
    data = request.get_json(silent=True) or {}

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip()
    phone = (data.get("phone") or "").strip()
    message = (data.get("message") or "").strip()

    # ---- validation ----
    if not name or not email or not message:
        return jsonify({"success": False, "error": "Name, email, and message are required."}), 400

    if not EMAIL_RE.match(email):
        return jsonify({"success": False, "error": "That email address doesn't look right."}), 400

    if len(message) > 3000:
        return jsonify({"success": False, "error": "Message is too long."}), 400

    entry = {
        "name": name,
        "email": email,
        "phone": phone,
        "message": message,
        "received_at": datetime.utcnow().isoformat() + "Z",
    }

    try:
        save_submission(entry)
    except OSError:
        return jsonify({"success": False, "error": "Could not save your message. Please try again."}), 500

    # In production, this is where you'd send an email / Slack notification
    # instead of (or in addition to) writing to a local file, e.g. via
    # smtplib, SendGrid, Postmark, etc.

    return jsonify({"success": True}), 200


@app.route("/api/submissions", methods=["GET"])
def list_submissions():
    """Simple internal endpoint to review inquiries. In production, put this
    behind authentication before deploying anywhere public."""
    return jsonify(load_submissions())


if __name__ == "__main__":
    app.run(debug=True, port=5000)
