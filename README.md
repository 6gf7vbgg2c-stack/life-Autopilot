# LIFE AUTOPILOT

**Tagline:** Your life. Your intelligence. Your control.

LIFE AUTOPILOT is a Personal Intelligence System built as a modular full-stack web application. It combines a persistent local SQLite workspace for tasks, approved personal memory, and system activity with a server-side Gemini AI assistant (`gemini-4-hydrogen`) that proposes plans, memories, and task drafts only with explicit user confirmation.

## Architecture Overview

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide icons
- **Backend:** Node.js + Express (`server.ts`) exposing REST endpoints under `/api/*` for future web and mobile (iOS/Android) clients
- **AI Engine:** `@google/genai` on the server (`gemini-4-hydrogen`), reading `GEMINI_API_KEY` from server environment variables
- **Database:** Local SQLite (`node:sqlite` `DatabaseSync` at `./data/life-autopilot.db`) with parameterized queries
- **Localization:** Russian (`ru`, default), Uzbek (`uz`), and English (`en`)

## Project Structure

```
.
├── server.ts                      # Express entry point (Vite dev middleware / prod static)
├── src/
│   ├── shared/types.ts            # Shared TypeScript domain contracts
│   ├── server/
│   │   ├── db.ts                  # SQLite schema & parameterized data access
│   │   ├── geminiService.ts       # Server-side Gemini integration & structured proposals
│   │   └── routes.ts              # REST API routes (/api/*)
│   ├── services/api.ts            # Frontend API client
│   ├── i18n/
│   │   ├── translations.ts        # RU / UZ / EN dictionaries
│   │   └── index.ts               # Locale date/time formatting helpers
│   ├── components/
│   │   ├── Layout.tsx             # Sidebar, mobile drawer, header controls
│   │   ├── Modal.tsx              # Accessible modal dialog
│   │   ├── ConfirmDialog.tsx      # Confirmation prompt for destructive actions
│   │   └── MarkdownText.tsx       # Safe React markdown rendering
│   ├── pages/
│   │   ├── HomePage.tsx           # Personal Dashboard
│   │   ├── AssistantPage.tsx      # AI Core, Smart Actions, approval cards
│   │   ├── TasksPage.tsx          # Task Management (views, filters, CRUD)
│   │   ├── MemoryPage.tsx         # Personal Memory System (categories, search, CRUD)
│   │   ├── ActivityPage.tsx       # Chronological Activity Center
│   │   └── SettingsPage.tsx       # Language, theme, AI status, voice readiness, privacy
│   ├── App.tsx                    # Root application state & routing
│   ├── index.css                  # Tailwind v4 configuration & theme tokens
│   └── main.tsx                   # React DOM bootstrap
├── .env.example                   # Environment variable template
└── package.json
```

## Setup & Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (or configure secrets in your hosting environment):
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` in `.env` (or AI Studio **Settings > Secrets**). The key is read strictly on the server and never exposed to the browser.

3. **Run in development mode:**
   ```bash
   npm run dev
   ```
   The app and API server run on `http://localhost:3000`.

4. **Build and run in production:**
   ```bash
   npm run build
   npm start
   ```

5. **Type-check:**
   ```bash
   npm run lint
   ```

## Security & Privacy Design

- `GEMINI_API_KEY` is accessed exclusively in `src/server/geminiService.ts`.
- All SQLite statements use parameterized queries.
- The assistant never saves memories or creates tasks automatically; every proposal requires explicit user confirmation.
- Destructive actions (deleting tasks, memories, or clearing conversation history) require confirmation.
- Voice input uses browser `SpeechRecognition` only when natively supported and initiated manually—never background listening.
