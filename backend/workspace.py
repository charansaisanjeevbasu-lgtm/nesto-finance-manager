"""Session-scoped prototype workspace. Do not use for sensitive production data."""
import json, os, secrets, sqlite3
from pathlib import Path
from urllib.parse import urlsplit
from flask import Blueprint, jsonify, request, session, send_from_directory

workspace = Blueprint("workspace", __name__)
DOCS = Path(__file__).resolve().parent.parent / "docs"

def database():
    path = os.getenv("WORKSPACE_DB", str(Path(__file__).resolve().parent / "workspace.sqlite3"))
    db = sqlite3.connect(path, timeout=10)
    db.execute("CREATE TABLE IF NOT EXISTS workspace (id TEXT PRIMARY KEY, records TEXT NOT NULL)")
    return db

def register(app):
    app.secret_key = os.getenv("SESSION_SECRET") or secrets.token_hex(32)
    app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax",
                      MAX_CONTENT_LENGTH=256 * 1024)
    app.register_blueprint(workspace)

@workspace.get("/lab/")
def lab():
    return send_from_directory(DOCS, "index.html")

@workspace.get("/lab/<path:filename>")
def lab_asset(filename):
    return send_from_directory(DOCS, filename)

@workspace.get("/api/workspace")
def read_workspace():
    token = session.get("workspace_id")
    if not token:
        token = session["workspace_id"] = secrets.token_urlsafe(24)
    with database() as db:
        row = db.execute("SELECT records FROM workspace WHERE id = ?", (token,)).fetchone()
    return jsonify(records=json.loads(row[0]) if row else None)

@workspace.put("/api/workspace")
def write_workspace():
    origin = request.headers.get("Origin")
    if origin and urlsplit(origin).netloc != request.host:
        return jsonify(error="Cross-origin writes are not allowed"), 403
    if not request.is_json or not session.get("workspace_id"):
        return jsonify(error="Initialize the workspace first"), 400
    records = (request.get_json(silent=True) or {}).get("records")
    if not isinstance(records, list) or len(records) > 500:
        return jsonify(error="Invalid records"), 400
    for record in records:
        if not isinstance(record, dict) or len(record) > 12:
            return jsonify(error="Invalid record"), 400
        if any(not isinstance(k, str) or len(k) > 40 or
               not isinstance(v, (str, int, float)) or len(str(v)) > 200
               for k, v in record.items()):
            return jsonify(error="Invalid record fields"), 400
    with database() as db:
        db.execute("INSERT OR REPLACE INTO workspace(id, records) VALUES (?, ?)",
                   (session["workspace_id"], json.dumps(records)))
    return jsonify(saved=True)
