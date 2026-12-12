import os
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template

from analytics import get_current, get_history

load_dotenv()
app = Flask(__name__)


@app.route("/")
@app.route("/dashboard")
def dashboard():
    return render_template("dashboard.html")


@app.route("/api/current")
def current():
    return jsonify(get_current())


@app.route("/api/history")
def history():
    return jsonify(get_history())


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
