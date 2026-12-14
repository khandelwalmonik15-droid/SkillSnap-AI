"""Flask API for SkillSnap AI's Groq-backed advice and demo mode."""

import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from services import groq_service
from services.ai_service import AIServiceError, generate_career_advice, generate_chat_reply, generate_roadmap_advice


# Load backend/.env explicitly, without printing or modifying it.
load_dotenv(Path(__file__).resolve().parent / ".env")


def create_app():
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 64 * 1024
    origins = [origin.strip() for origin in os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").split(",") if origin.strip()]
    CORS(app, resources={r"/api/*": {"origins": origins}}, methods=["GET", "POST"], allow_headers=["Content-Type"])

    @app.get("/api/health")
    def health():
        mode = "groq" if groq_service.is_configured() else "demo"
        return jsonify({"status": "ok", "mode": mode, "provider": mode})

    @app.errorhandler(413)
    def request_too_large(_error):
        return jsonify({"error": "Request body is too large (64 KB maximum)."}), 413

    @app.errorhandler(404)
    def not_found(_error):
        return jsonify({"error": "Endpoint not found."}), 404

    def run_service(service):
        if not request.is_json:
            return jsonify({"error": "Content-Type must be application/json."}), 415
        payload = request.get_json(silent=True)
        if not isinstance(payload, dict):
            return jsonify({"error": "Request body must be a JSON object."}), 400
        try:
            return jsonify(service(payload))
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        except AIServiceError:
            app.logger.warning("AI advice provider request failed")
            return jsonify({"error": "The advice service is temporarily unavailable."}), 503

    @app.post("/api/ai/chat")
    def chat():
        return run_service(generate_chat_reply)

    @app.post("/api/ai/career-advice")
    def career_advice():
        return run_service(generate_career_advice)

    @app.post("/api/ai/roadmap-advice")
    def roadmap_advice():
        return run_service(generate_roadmap_advice)

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host=os.getenv("HOST", "127.0.0.1"), port=int(os.getenv("PORT", "5000")), debug=os.getenv("FLASK_DEBUG", "false").lower() == "true")
