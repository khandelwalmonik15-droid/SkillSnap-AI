"""Reserved for a future server-side Groq provider integration.

This module intentionally makes no network calls and does not require an API key.
Implement provider calls here before enabling a real provider in ai_service.
"""


class GroqNotConfiguredError(RuntimeError):
    """Raised when a caller attempts to use the not-yet-implemented provider."""


def is_configured():
    """Return whether a key is available without exposing or logging its value."""
    import os

    return bool(os.getenv("GROQ_API_KEY", "").strip())


def generate_response(_messages):
    """Provider placeholder; deliberately does not contact Groq."""
    raise GroqNotConfiguredError("Groq integration is not implemented yet.")
