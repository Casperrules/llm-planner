# LLM Kanban Frontend

This is a frontend-only React + Vite app that accepts a business requirement, sends it to an LLM (or a mock), receives Jira-like ticket breakdowns with time estimates, and renders them in a simple Kanban board (`To Do`, `In Progress`, `Done`).

Quick start

1. Install dependencies

```bash
cd llm-kanban-frontend
npm install
```

2. Create a `.env` based on `.env.example` and add your Gemini API key if you want to test real calls.

3. Start the dev server

```bash
npm run dev
```

Notes

- The app supports a `USE_MOCK` flag (defaults to true in `.env.example`) so you can test without an API key.
- If you provide `VITE_GEMINI_API_KEY` and `VITE_GEMINI_API_URL`, the app will attempt to call that endpoint. Because this is a frontend-only app, API keys in the client are not secure — for production you should proxy requests through a server.
