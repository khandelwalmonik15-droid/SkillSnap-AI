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


def _provider_response(message, **data):
    return {"mode": "groq", "provider": "groq", "isDemo": False, "message": message, **data}


def _generate(system_prompt, user_prompt):
    if not groq_service.is_configured():
        return None
    try:
        return groq_service.generate_response([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ])
    except groq_service.GroqServiceError as error:
        raise AIServiceError("The advice provider is temporarily unavailable.") from error


def _profile_context(profile):
    return {
        "name": _text(profile.get("name"), "profile.name"),
        "interests": _list(profile, "interests"),
        "strengths": _list(profile, "strengths"),
        "skills": _list(profile, "skills") + _list(profile, "customSkills"),
        "hours": _text(profile.get("hours"), "profile.hours"),
        "learningPreferences": _text(profile.get("learningStyle"), "profile.learningStyle"),
    }


def generate_chat_reply(payload):
    prompt = _text(payload.get("message"), "message", required=True)
    profile = _profile(payload)
    career = _text(payload.get("selectedCareer"), "selectedCareer")
    context = _profile_context(profile)
    answer = _generate(
        "You are SkillSnap AI, a practical, supportive career and learning guide for college students. "
        "Give beginner-friendly, actionable guidance. Use only the student's shared context, avoid guarantees, "
        "and keep advice concise.",
        f"Student profile: {context}\nSelected career: {career or 'not selected'}\nStudent message: {prompt}",
    )
    if answer is not None:
        return _provider_response(answer, selectedCareer=career or None)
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
    groq_answer = _generate(
        "You are SkillSnap AI, a thoughtful career exploration guide for college students. Explain how a role "
        "may connect to their interests, strengths, existing skills, and learning preferences. Suggest skills to "
        "develop, realistic next steps, and beginner-friendly project ideas. Do not promise jobs, salaries, or outcomes.",
        f"Student profile: {_profile_context(profile)}\nCareer to explore: {career}",
    )
    if groq_answer is not None:
        return _provider_response(groq_answer, selectedCareer=career, suggestedNextStep=groq_answer, context=_context(profile))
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
    tasks = roadmap.get("tasks", [])
    if not isinstance(tasks, list) or any(not isinstance(task, (str, dict)) for task in tasks):
        raise ValueError("roadmap.tasks must be a list of task names or objects.")
    if any(isinstance(task, dict) and not isinstance(task.get("title", ""), str) for task in tasks):
        raise ValueError("Roadmap task titles must be text.")
    completed = roadmap.get("completed", [])
    if not isinstance(completed, list) or any(not isinstance(item, str) for item in completed):
        raise ValueError("roadmap.completed must be a list of text values.")
    task_names = [task if isinstance(task, str) else task.get("title", "") for task in tasks[:60]]
    completed_names = [
        (task if isinstance(task, str) else task.get("title", ""))
        for task in tasks[:60]
        if (isinstance(task, dict) and (task.get("completed") is True or task.get("id") in completed))
        or (isinstance(task, str) and task in completed)
    ]
    completed_names.extend(item for item in completed if item not in completed_names)
    pending = [task for task in task_names if task and task not in completed_names]
    groq_answer = _generate(
        "You are SkillSnap AI, a practical learning coach for college students. Give actionable guidance on the "
        "next step for the selected career. Use the provided roadmap, completion state, current skills, and available "
        "learning time. Avoid repeating mastered skills unless needed for a clear reason; keep suggestions realistic.",
        f"Student profile: {_profile_context(profile)}\nCareer: {career}\nRoadmap phases: {phase_names}\n"
        f"Tasks: {task_names}\nCompleted task identifiers or names: {completed_names}\nPending tasks: {pending}",
    )
    if groq_answer is not None:
        return _provider_response(groq_answer, selectedCareer=career, phases=phase_names, context=_context(profile))
    hours = _text(profile.get("hours"), "profile.hours")
    phase_context = f" Your roadmap phases are {', '.join(phase_names)}." if phase_names else " Start with the foundation phase and add steps as you learn more."
    schedule = f"Plan around your {hours} weekly learning window" if hours else "Choose a weekly learning window that feels manageable"
    advice = f"For your {career} roadmap, {schedule}. Focus on one skill at a time, connect it to a small project, and leave room to adjust the plan based on what interests you.{phase_context}"
    return _response(advice, selectedCareer=career, phases=phase_names, context=_context(profile))
