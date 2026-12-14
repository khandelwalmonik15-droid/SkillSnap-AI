"""Server-side Groq chat completions."""

import os

from groq import Groq


DEFAULT_MODEL = "llama-3.3-70b-versatile"
REQUEST_TIMEOUT_SECONDS = 30.0


class GroqServiceError(RuntimeError):
    """A sanitized provider failure safe to handle at the API boundary."""


def is_configured():
    return bool(os.getenv("GROQ_API_KEY", "").strip())


def generate_response(messages):
    """Generate text from role/content messages using the official Groq SDK."""
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        raise GroqServiceError("Groq is not configured.")
    if not isinstance(messages, list) or not messages:
        raise ValueError("messages must be a non-empty list.")

    model = os.getenv("GROQ_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL
    try:
        client = Groq(api_key=api_key, timeout=REQUEST_TIMEOUT_SECONDS, max_retries=1)
        result = client.chat.completions.create(model=model, messages=messages, temperature=0.6)
        content = result.choices[0].message.content if result.choices else None
        if not isinstance(content, str) or not content.strip():
            raise GroqServiceError("Groq returned an empty response.")
        return content.strip()
    except GroqServiceError:
        raise
    except Exception as error:
        # Do not propagate SDK exception strings; they may contain request details.
        from groq import APIConnectionError, APITimeoutError, AuthenticationError, RateLimitError

        if isinstance(error, AuthenticationError):
            reason = "authentication failed"
        elif isinstance(error, RateLimitError):
            reason = "rate limit reached"
        elif isinstance(error, (APIConnectionError, APITimeoutError, TimeoutError)):
            reason = "connection or timeout failure"
        else:
            reason = "provider request failed"
        raise GroqServiceError(f"Groq {reason}.") from None
