import os
import requests
from flask import (
    Flask, render_template, request, redirect,
    url_for, flash, jsonify,
)

app = Flask(__name__)
app.secret_key = "dev-secret-key"

AI_SERVICE_URL = os.getenv("AI_SERVICE_URL", "http://localhost:8000")


@app.route("/")
def index():
    return redirect(url_for("upload"))


@app.route("/upload", methods=["GET", "POST"])
def upload():
    if request.method == "POST":
        if "pdfs" not in request.files:
            flash("No file field in request.")
            return redirect(url_for("upload"))

        files = [f for f in request.files.getlist("pdfs")
                 if f and f.filename.lower().endswith(".pdf")]

        if not files:
            flash("Please select at least one PDF file.")
            return redirect(url_for("upload"))

        multipart = [
            ("files", (f.filename, f.stream, f.mimetype or "application/pdf"))
            for f in files
        ]

        try:
            resp = requests.post(
                f"{AI_SERVICE_URL}/ingest",
                files=multipart,
                timeout=600,
            )
            if resp.status_code == 200:
                data = resp.json()
                flash(f"Ingestion complete — {data.get('chunks_indexed', 0)} chunks indexed.")
                return redirect(url_for("assistant"))
            flash(f"Ingestion failed: {resp.text}")
        except requests.RequestException as e:
            flash(f"Cannot reach AI service: {e}")

        return redirect(url_for("upload"))

    return render_template("upload.html")


@app.route("/assistant")
def assistant():
    return render_template("assistant.html")


@app.route("/ask", methods=["POST"])
def ask():
    payload = request.get_json(silent=True) or {}
    question = (payload.get("question") or "").strip()
    if not question:
        return jsonify({"error": "Empty question"}), 400

    try:
        resp = requests.post(
            f"{AI_SERVICE_URL}/ask",
            json={"question": question},
            timeout=120,
        )
        return (resp.content, resp.status_code,
                {"Content-Type": "application/json"})
    except requests.RequestException as e:
        return jsonify({"error": str(e)}), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
