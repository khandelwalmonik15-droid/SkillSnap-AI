# SkillSnap AI

### Your potential. Unfiltered.

SkillSnap AI is an early-stage career discovery product for students. It is designed to help people see how their interests and strengths might connect to future roles, and to make room for more than one possible path.

The current project is a polished, responsive landing page that introduces this vision. It is the starting point for a broader student career exploration experience.

## What’s implemented

- Responsive landing page with hero, “How it works,” possibilities, and closing sections.
- Career map illustration showing example strengths and a product designer match. This is static presentation content, not a live recommendation.
- In-page navigation and contact links.
- Motion effects with reduced-motion support.
- Keyboard-visible focus styling for links.
- Dark visual theme with violet accents.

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
└── frontend/
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── assets/
        ├── components/
        ├── data/
        ├── hooks/
        ├── layouts/
        ├── pages/
        │   └── Home.jsx
        ├── services/
        └── styles/
            └── index.css
```

The `assets`, `components`, `data`, `hooks`, `layouts`, and `services` directories are placeholders at this stage.

## Run locally

### Requirements

- Node.js and npm

### Setup

From the repository root:

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

## Development commands

Run these from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run build` | Create a production build in `frontend/dist/`. |
| `npm run preview` | Preview the production build locally (run after `npm run build`). |

## Project status

**Early frontend prototype.** The repository currently contains the public-facing landing page only. There is no backend, database, user onboarding, working AI recommendation flow, student dashboard, or configured test framework. The career examples on the page are illustrative.

## Planned direction

The broader product direction described in the project guidelines includes:

- Student onboarding around interests and strengths.
- Career recommendations and skill gap insights.
- Personalized learning roadmaps and project suggestions.
- A student progress dashboard.
- Backend services and demo data for unavailable AI services.

These are plans, not current capabilities.
