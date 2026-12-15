# CreativeFlow AI — Creative Campaign Operating System

[![CI](https://github.com/sameershaik22/Creative-Ai-Flow/actions/workflows/ci.yml/badge.svg)](https://github.com/sameershaik22/Creative-Ai-Flow/actions/workflows/ci.yml)

> **From brand research to creative strategy, content production, campaign calendar, and human approval — one glassmorphic intelligent workspace for modern marketing agencies.**

Built with **Next.js (TypeScript)** · **Tailwind CSS** · **FastAPI** · **SQLAlchemy (SQLite / Neon PostgreSQL)** · **Gemini API** · **Tavily Search**.

---

## Architecture Overview

CreativeFlow AI replaces disconnected spreadsheets and generic chat prompts with a connected **5-Agent Creative Workflow Orchestrator**:

1. **Research Agent** — Synthesizes industry insights, competitor positioning & gaps, target audience pain points, and market opportunities (uses Tavily + Gemini when API keys are set, or labeled Illustrative Demo Mode).
2. **Strategy Agent** — Generates campaign objectives, target personas, channel messaging angles (Instagram & LinkedIn), creative direction, and weighted content pillars.
3. **Content Agent** — Produces structured Reels, Carousel slide decks, Talking-Head Video Scripts, and LinkedIn posts with hooks, captions, hashtags, and CTAs.
4. **Planning Agent** — Schedules deliverables across a 30-day multi-platform cadence.
5. **Review Agent** — Evaluates brand voice consistency, assigns QA scores, and queues items for the **Human Approval System**.

---

## Core Pages & Modules

| Route | Module |
| --- | --- |
| `/dashboard` | Agency Command Dashboard + Natural-Language 5-Agent Brief Launcher |
| `/brands` | Client Brand Workspaces (GlowSkin, Veloce Brew, custom clients) |
| `/brands/new` | Guided Brand Onboarding (voice sliders, palette, platforms) |
| `/research` | AI Market & Competitor Research Matrix |
| `/strategy` | Campaign Strategy Builder, Personas & 4 Content Pillars |
| `/content-studio` | Multi-Format Content Studio (Reels, Carousels, Video Scripts, Posts) |
| `/calendar` | Interactive 30-Day Publishing Calendar & Rescheduling |
| `/assets` | Creative Asset Library with File Upload |
| `/approvals` | Split-Screen Human Approval Desk with Live Social Mockup & Audit Trail |
| `/campaigns` | Campaign Management & 5-Agent Execution Telemetry |
| `/settings` | Gemini / Tavily API Keys, Model Selector & GlowSkin Demo Reset |

---

## Local Quick Start

### 1. Backend (FastAPI)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

API docs available at `http://localhost:8000/docs`.  
To use Neon PostgreSQL instead of local SQLite, copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`.

### 2. Frontend (Next.js)

```powershell
cd frontend
npm run dev
```

Open `http://localhost:3000`.

### 3. Run Backend Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

---

## Showcase Demo (GlowSkin)

The workspace pre-seeds the **GlowSkin** 30-day Urban Radiance Sprint (`30` campaign days, `15` content ideas across Instagram & LinkedIn, `4` content pillars, competitor benchmarks, and `5` custom brand assets) so you can demonstrate the full agency workflow immediately.
