# SkillSnap AI

### Your potential. Unfiltered.

SkillSnap AI is an early-stage career discovery product for students. It helps students explore how their interests and strengths might connect to future roles and follow a learning path at their own pace.

## What’s implemented

- React + Vite frontend with a responsive landing page and student experience.
- Student onboarding and profile for capturing interests, strengths, skills, and learning availability.
- Career discovery and recommendations based on demo logic; these are exploratory suggestions, not predictions.
- Personalized learning roadmap with progress tracking.
- Student dashboard with career and learning progress information.
- Optional Flask API with chat, career advice, and roadmap advice endpoints. API responses currently use demo mode; real Groq integration is not implemented.
- Motion effects with reduced-motion support, keyboard-visible focus styling, and a dark visual theme with violet accents.

## Technology

- React 19
- Vite 8
- Tailwind CSS 4 (Vite plugin configured)
- Framer Motion
- Lucide React
- Recharts is installed, but not currently used in the interface.

## Project structure

```text
SkillSnap-AI/
├── AGENTS.md
├── README.md
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── services/
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── pages/
        │   ├── CareerDiscovery.jsx
        │   ├── Dashboard.jsx
        │   ├── Home.jsx
        │   ├── LearningRoadmap.jsx
        │   ├── Onboarding.jsx
        │   └── Profile.jsx
        ├── services/
        └── styles/
```

## Run locally

### Requirements

- Node.js and npm (for the frontend)
- Python (for the optional backend)

### Setup

From the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local development URL in the terminal. The frontend can run without the backend; career discovery uses frontend demo logic.

## Development commands

Run these from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create a production build in `frontend/dist/`. |
| `npm run preview` | Preview the production build locally (run after `npm run build`). |

## Project status

**Early-stage application.** The repository includes a React + Vite frontend with student onboarding and profile, career discovery using demo recommendation logic, a personalized learning roadmap with progress tracking, and a student dashboard. An optional Flask backend provides three demo API endpoints. The API runs in demo mode, and real Groq integration is not implemented. These features are an early implementation and are not presented as production-ready.

## Planned direction

The current student experience includes:

- Student onboarding around interests and strengths.
- Career recommendations and skill gap insights.
- Personalized learning roadmaps and project suggestions.
- A student progress dashboard.
- Optional Flask API endpoints for chat, career advice, and roadmap advice, currently returning demo responses.

Career recommendations are currently based on frontend demo logic. Real Groq integration is not implemented.

## Optional Flask demo API

The frontend does not require the backend. To run the Flask API, create and activate a virtual environment from the repository root, install the backend requirements, and start the app:

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

The API listens on `http://127.0.0.1:5000` by default. Its three POST endpoints are `/api/ai/chat`, `/api/ai/career-advice`, and `/api/ai/roadmap-advice`; `GET /api/health` reports the API's demo status. Set `FRONTEND_ORIGIN` if the Vite origin differs from `http://localhost:5173`. Copy `frontend/.env.example` to `frontend/.env` to configure `VITE_API_BASE_URL` if needed. Backend settings are listed in `backend/.env.example` and can be provided through the process environment. No API key is needed for demo mode. Real Groq integration is not implemented; `backend/services/groq_service.py` is a provider placeholder.
