# Repository Guidelines

## Product & Experience

SkillSnap AI helps college students discover careers and follow personalized learning roadmaps. Use the tagline “Your potential. Unfiltered.” Keep the landing page minimal and the student dashboard rich and informative. Aim for a polished, futuristic AI product experience with responsive layouts, clear navigation, and thoughtful loading, empty, and error states. Keep the MVP focused.

## Brand & Visual Design

Use obsidian black `#09090F`, dark surfaces `#111118` and `#171421`, electric violet `#8B5CF6`, lavender `#C4B5FD`, and soft white `#F5F3FF`. Apply subtle glow, refined typography, and purposeful animation. Make all interactions accessible, support keyboard use, and respect reduced-motion preferences.

## Architecture & Project Structure

Planned stack: React with Vite, Tailwind CSS, Framer Motion, Lucide React, and Recharts on the frontend; Python with Flask on the backend. Organize frontend features and shared UI into focused, reusable modules, keep backend routes and services modular, and place tests with the relevant app or in dedicated test directories. The OpenAI API must be called only from the backend. When the API is unavailable, provide realistic sample data through demo mode.

## Development Practices

Write clean, maintainable code and favor reusable components. Check existing implementation before changing it; preserve working behavior while making focused improvements. Do not expose API keys in frontend code or commit secrets. Keep configuration in environment variables and provide placeholder examples only.

## Build, Run & Test

The React + Vite app lives in `frontend/`; install its dependencies with `cd frontend` then `npm install`. Use `npm run dev` for local development, `npm run build` for the production bundle, and `npm run preview` to serve that bundle locally. No test framework is configured yet. Add and document focused tests when product behavior is implemented, especially onboarding, recommendations, roadmaps, dashboard states, responsive layouts, and demo mode.

## Core Product Flows

Build for student onboarding, AI-powered career recommendations, skill gap analysis, personalized learning roadmaps, project recommendations, and a student progress dashboard. Keep recommendations understandable and present progress in a useful, scannable way.

## Commits & Pull Requests

Use concise, imperative commit subjects (for example, `Add roadmap progress view`). Pull requests should describe the user-facing change, note important implementation choices, list checks run, link related issues where relevant, and include screenshots for visual changes.
