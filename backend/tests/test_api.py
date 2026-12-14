import unittest
from unittest.mock import patch

from app import create_app
from services.groq_service import GroqServiceError


class AIAPITests(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()
        self.profile = {
            "interests": ["design", "technology"],
            "strengths": ["creativity"],
            "skills": ["HTML"],
            "customSkills": [],
            "hours": "5 hours",
            "learningStyle": "hands-on",
        }

    @patch("services.groq_service.is_configured", return_value=False)
    def test_demo_health_and_endpoints(self, _configured):
        health = self.client.get("/api/health")
        self.assertEqual(health.json, {"status": "ok", "mode": "demo", "provider": "demo"})
        responses = [
            self.client.post("/api/ai/chat", json={"message": "What should I learn?", "profile": self.profile}),
            self.client.post("/api/ai/career-advice", json={"selectedCareer": "Product designer", "profile": self.profile}),
            self.client.post("/api/ai/roadmap-advice", json={"selectedCareer": "Product designer", "profile": self.profile, "roadmap": {"phases": [{"name": "Beginner"}], "tasks": ["Learn: Wireframes"]}}),
        ]
        for response in responses:
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json["mode"], "demo")
            self.assertEqual(response.json["provider"], "demo")
            self.assertTrue(response.json["isDemo"])

    @patch("services.groq_service.is_configured", return_value=True)
    @patch("services.groq_service.generate_response", return_value="Mocked personalized guidance.")
    def test_groq_health_and_all_features(self, _generate, _configured):
        health = self.client.get("/api/health")
        self.assertEqual(health.json, {"status": "ok", "mode": "groq", "provider": "groq"})
        requests = [
            ("/api/ai/chat", {"message": "How can I start?", "profile": self.profile}),
            ("/api/ai/career-advice", {"selectedCareer": "Product designer", "profile": self.profile}),
            ("/api/ai/roadmap-advice", {"selectedCareer": "Product designer", "profile": self.profile, "roadmap": {"phases": [], "tasks": []}}),
        ]
        for path, payload in requests:
            response = self.client.post(path, json=payload)
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json["message"], "Mocked personalized guidance.")
            self.assertEqual(response.json["mode"], "groq")
            self.assertEqual(response.json["provider"], "groq")
            self.assertFalse(response.json["isDemo"])
        self.assertEqual(_generate.call_count, 3)

    @patch("services.groq_service.is_configured", return_value=True)
    @patch("services.groq_service.generate_response", side_effect=GroqServiceError("safe failure"))
    def test_provider_failure_is_controlled_and_never_demo(self, _generate, _configured):
        response = self.client.post("/api/ai/chat", json={"message": "Help", "profile": self.profile})
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json, {"error": "The advice service is temporarily unavailable."})

    def test_invalid_json_and_payloads(self):
        wrong_type = self.client.post("/api/ai/chat", data="{}", content_type="text/plain")
        malformed = self.client.post("/api/ai/chat", data="{", content_type="application/json")
        invalid_field = self.client.post("/api/ai/chat", json={"message": 12})
        self.assertEqual(wrong_type.status_code, 415)
        self.assertEqual(malformed.status_code, 400)
        self.assertEqual(invalid_field.status_code, 400)


if __name__ == "__main__":
    unittest.main()
