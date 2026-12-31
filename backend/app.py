import os
from datetime import datetime
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS

app = Flask(__name__, static_folder="../frontend", static_url_path="")
CORS(app, resources={r"/api/*": {"origins": os.getenv("CORS_ORIGINS", "*")}})

@app.get("/")
def index():
    return send_from_directory(app.static_folder, "index.html")

@app.get("/<path:filename>")
def assets(filename):
    return send_from_directory(app.static_folder, filename)

@app.get("/api/health")
def health():
    return jsonify(status="healthy", service="Nesto", timestamp=datetime.utcnow().isoformat())

@app.post("/api/auth/demo")
def demo_auth():
    payload = request.get_json(silent=True) or {}
    return jsonify(authenticated=True, mode="demo", user=payload.get("email", "demo@example.com"))

@app.get("/api/demo")
def demo():
    return jsonify(message="Personal Finance Management Platform demo is running. Add project data through the REST API.")

@app.get("/api/modules")
def modules():
    return jsonify(modules=['Monthly salary', 'Groceries', 'Emergency fund', 'Mutual fund SIP'])

try:
    from .workspace import register
except ImportError:
    from workspace import register
register(app)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=os.getenv("FLASK_DEBUG") == "1")
