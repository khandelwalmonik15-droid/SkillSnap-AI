"""Provider routing and contextual demo responses."""

from services import groq_service


class AIServiceError(RuntimeError):
    """A provider failed after request validation."""


MAX_TEXT_LENGTH = 4000


def _text(value, label, required=False):
    if value is None:
        value = ""
    if not isinstance(value, str):
        raise ValueError(f"{label} must be text.")
    value = value.strip()
    if required and not value:
        raise ValueError(f"{label} is required.")
    if len(value) > MAX_TEXT_LENGTH:
        raise ValueError(f"{label} must be {MAX_TEXT_LENGTH} characters or fewer.")
    return value


def _list(profile, key):
    value = profile.get(key, [])
    if not isinstance(value, list) or any(not isinstance(item, str) for item in value):
        raise ValueError(f"profile.{key} must be a list of text values.")
    return [item.strip() for item in value if item.strip()][:20]


def _profile(payload):
    profile = payload.get("profile", {})
    if not isinstance(profile, dict):
        raise ValueError("profile must be an object.")
    return profile


def _context(profile):
    name = _text(profile.get("name"), "profile.name")
    interests = _list(profile, "interests")
    strengths = _list(profile, "strengths")
    skills = _list(profile, "skills") + _list(profile, "customSkills")
    hours = _text(profile.get("hours"), "profile.hours")
    parts = []
    if name:
        parts.append(f"{name}, ")
    if interests:
        parts.append(f"your interests in {', '.join(interests[:3])}")
    if strengths:
        parts.append(f"your strengths in {', '.join(strengths[:3])}")
    if skills:
        parts.append(f"skills such as {', '.join(skills[:3])}")
    if hours:
        parts.append(f"and {hours} available learning time")
    return " ".join(parts).strip().rstrip(",") or "the information you have shared"


def _response(message, **data):
    return {"mode": "demo", "provider": "demo", "isDemo": True, "message": message, **data}


def generate_chat_reply(payload):
    prompt = _text(payload.get("message"), "message", required=True)
    profile = _profile(payload)
    career = _text(payload.get("selectedCareer"), "selectedCareer")
    prompt_lower = prompt.lower()
    if career:
        answer = f"For {career}, start with one small project that connects to { _context(profile) }. Break it into a skill to practice, a simple result to show, and one question to learn from."
    elif any(word in prompt_lower for word in ("career", "job", "path", "role")):
        answer = f"A useful starting point is to compare roles against { _context(profile) }. Pick two possibilities, look at their everyday tasks, then try a small project before deciding what fits."
    elif any(word in prompt_lower for word in ("study", "learn", "skill", "roadmap")):
        answer = f"For your next learning step, choose one skill connected to { _context(profile) } and practice it in a small project this week. A finished example can help you decide what to learn next."
    else:
        answer = f"You asked: “{prompt}” A practical next step is to connect that question to { _context(profile) }, then explore it with a small, low-pressure project."
    return _response(answer, selectedCareer=career or None)


def generate_career_advice(payload):
    profile = _profile(payload)
    career = _text(payload.get("selectedCareer"), "selectedCareer", required=True)
    if len(career) > 120:
        raise ValueError("selectedCareer must be 120 characters or fewer.")
    interests = _list(profile, "interests")
    strengths = _list(profile, "strengths")
    skills = _list(profile, "skills") + _list(profile, "customSkills")
    focus = strengths[:2] or interests[:2] or skills[:2]
    focus_text = ", ".join(focus) if focus else "your curiosity and experiences so far"
    next_step = f"Try a small {career} project that uses {focus_text}; note which part you enjoyed and which skill you want to practice next."
    return _response(f"{career} could be worth exploring because it gives you a way to build on {focus_text}. This is an exploration idea, not a prediction of career fit. {next_step}", selectedCareer=career, suggestedNextStep=next_step, context=_context(profile))


def generate_roadmap_advice(payload):
    profile = _profile(payload)
    career = _text(payload.get("selectedCareer"), "selectedCareer", required=True)
    roadmap = payload.get("roadmap", {})
    if not isinstance(roadmap, dict):
        raise ValueError("roadmap must be an object.")
    phases = roadmap.get("phases", [])
    if not isinstance(phases, list):
        raise ValueError("roadmap.phases must be a list.")
    phase_names = []
    for phase in phases[:8]:
        if not isinstance(phase, dict):
            raise ValueError("Each roadmap phase must be an object.")
        name = phase.get("name", phase.get("id", ""))
        if not isinstance(name, str):
            raise ValueError("Roadmap phase names must be text.")
        if name.strip():
            phase_names.append(name.strip()[:100])
    hours = _text(profile.get("hours"), "profile.hours")
    phase_context = f" Your roadmap phases are {', '.join(phase_names)}." if phase_names else " Start with the foundation phase and add steps as you learn more."
    schedule = f"Plan around your {hours} weekly learning window" if hours else "Choose a weekly learning window that feels manageable"
    advice = f"For your {career} roadmap, {schedule}. Focus on one skill at a time, connect it to a small project, and leave room to adjust the plan based on what interests you.{phase_context}"
    return _response(advice, selectedCareer=career, phases=phase_names, context=_context(profile))
