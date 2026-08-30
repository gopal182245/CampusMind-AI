# Agentflow AI

Agentflow AI is a workflow automation and operations-console platform built around a modern AI-first workflow builder, execution engine, and integration layer.

## Overview

The platform allows operators to:

- register and log in with JWT auth
- create and manage workflows
- build graphs visually using React Flow
- generate workflow drafts from natural-language prompts
- execute workflows and monitor live timeline events
- view notifications and execution history
- connect or inspect Gmail, Slack, Discord, and Google Sheets integrations
- operate in local demo mode when external services are not configured

## Architecture

- Backend: Node.js + Express + Mongoose + Socket.IO
- Frontend: Next.js Pages Router + React + Tailwind CSS + Zustand-ready patterns
- Workflow engine: in-memory execution fallback and BullMQ/Redis when configured
- AI generation: OpenRouter first, Gemini second, deterministic fallback third
- Execution events: streamed through Socket.IO

## Tech stack

- Next.js 16
- React 19
- Tailwind CSS
- @xyflow/react
- Socket.IO
- Express
- MongoDB + Mongoose
- JWT + bcryptjs
- BullMQ + ioredis
- Google Generative AI SDK
- LangChain

## Folder structure

- backend/src/config
- backend/src/controllers
- backend/src/middleware
- backend/src/models
- backend/src/routes
- backend/src/services
- frontend/src/pages
- frontend/src/styles

## Environment variables

Copy `.env.example` to `.env` and fill in the values you need. Sensitive values must never be committed to source control.

## Installation

### Backend

```bash
cd CampusMind-AI/backend
npm install
cp ../.env.example ../.env
npm run dev
```

### Frontend

```bash
cd CampusMind-AI/frontend
npm install
npm run dev
```

## MongoDB

Set `MONGODB_URI` in `.env` when you want MongoDB-backed persistence. If it is omitted, the app runs in a safe local fallback mode with in-memory storage.

## Redis

Set `REDIS_URL` to enable BullMQ queue processing. If Redis is unavailable, the application falls back to in-memory execution without crashing.

## AI

- OpenRouter is attempted first when `OPENROUTER_API_KEY` is set.
- Google Gemini is attempted next when `GEMINI_API_KEY` is set.
- If neither is configured, deterministic workflow generation is used.

## Integrations

The system includes a clean integration abstraction. If real credentials are not configured, the app remains usable in demo mode and clearly labels the status as demo mode. OAuth endpoints exist but return a clear message when no real credentials are configured.

## API overview

- `/api/auth/register`
- `/api/auth/login`
- `/api/auth/me`
- `/api/auth/logout`
- `/api/workflows`
- `/api/workflows/generate`
- `/api/workflows/:id/execute`
- `/api/executions`
- `/api/integrations/status`
- `/api/notifications`
- `/api/health`

## Testing

```bash
cd backend
npm test
cd ../frontend
npm run build
npm run lint
```

## Demo mode limitations

- OAuth connections are not real unless credentials are configured.
- External providers are not contacted without valid secrets.
- Real AI execution requires valid provider keys.

## Deployment

Deploy the backend and frontend as separate services. Configure environment variables in your hosting platform, then build the frontend and run the backend behind a secure reverse proxy with HTTPS enabled.
