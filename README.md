# OmniBuild AI Agents OS

OmniBuild is a self-hosted AI operations workspace for managing agents, conversations, knowledge sources, API keys, workflows, analytics, and administration from one dashboard.

## Product capabilities

- Multi-provider model configuration with local sandbox fallback
- Streaming chat and conversation folders
- Agent workspace and tool orchestration
- Knowledge-base and local RAG utilities
- API-key vault with server-side provider lookup
- Usage analytics, token accounting, and cost tracking
- Admin, settings, workflow, and file-management surfaces
- Prisma data model with SQLite development support and Docker/Postgres setup

## Run locally

Requirements: Node.js 20+, npm, and optionally Docker.

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open `http://localhost:3000`.

## Technology

Next.js, React, TypeScript, Tailwind CSS, Prisma, SQLite/PostgreSQL, Docker, and provider-agnostic AI service adapters.

## Engineering note

The current project includes a simulation sandbox so the interface can be demonstrated without live model credentials. Production deployment should use environment variables or a managed secret store and should not commit local database files or provider keys.


## Product thesis

OmniBuild treats AI as an operating environment rather than a single chat box. The dashboard gives users places to manage agents, models, knowledge, workflows, keys, files, analytics, and administration.

## Recruiter review

The project demonstrates product-level AI engineering: provider abstraction, streaming behavior, sandbox fallbacks, RAG utilities, token/cost accounting, Prisma modeling, dashboard UX, and deployment-aware configuration. The current repository intentionally excludes the local SQLite database and generated dependencies.


## Interface direction

The UI direction combines responsive product design with glassmorphism surfaces, layered gradients, soft depth, and purposeful motion. 3D-inspired cards, hover elevation, clear visual hierarchy, and state-aware color help users understand the product without overwhelming the workflow. Any motion should remain responsive, keyboard-friendly, readable on small screens, and respectful of reduced-motion preferences.
