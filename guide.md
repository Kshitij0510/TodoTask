# Electron Todo Task Guide

## What This Project Does

This repository contains three coordinated runtimes:

- `frontend` — a Next.js UI that renders the todo experience.
- `backend` — a NestJS API that validates and stores todo data in SQLite.
- `electron-app` — the desktop shell that loads the exported frontend and starts the backend inside the app.

## Work Done

1. Separated the application into a clean three-part architecture: UI, API, and desktop shell.
2. Kept the Next.js renderer focused on presentation and API calls instead of direct file or database access.
3. Added a NestJS backend that owns todo CRUD operations and SQLite persistence.
4. Enabled cross-origin access on the backend so the browser-based frontend can call it during development.
5. Wired the Electron preload layer to expose a small, safe todo API to the renderer.
6. Used IPC in the Electron app so the desktop UI talks to privileged code through narrow channels.
7. Added a static protocol for the packaged Electron app so it can load exported frontend assets locally.
8. Added asset preparation so the Electron app receives the built frontend and backend output before startup or packaging.
9. Configured the frontend for static export so it can ship correctly inside Electron.
10. Defined a workspace-level build flow that installs, builds, lints, and packages all three parts together.

## Running The Three Servers

### 1) Frontend server

Start the Next.js app from the `frontend` folder:

```bash
cd frontend
npm run dev
```

- Default URL: `http://localhost:3000`
- Purpose: browser-based UI development

### 2) Backend server

Start the NestJS API from the `backend` folder:

```bash
cd backend
npm run start:dev
```

- Default URL: `http://127.0.0.1:3001`
- Health check: `GET /health`
- Purpose: todo API and SQLite persistence

### 3) Electron desktop app

Start the desktop shell from the `electron-app` folder:

```bash
cd electron-app
npm run start
```

- Purpose: launches the desktop window
- Behavior: starts the backend internally on port `38765`, then loads the exported frontend

## How The Pieces Connect

- The frontend uses `NEXT_PUBLIC_BACKEND_URL` when running in a browser.
- By default, the frontend talks to `http://127.0.0.1:3001` in development.
- The Electron app starts its own backend process on `http://127.0.0.1:38765`.
- The Electron renderer talks to the main process through preload-exposed methods.
- The main process manages window creation, backend startup, and app shutdown.

## Recommended Local Workflow

1. Install dependencies for all packages:

```bash
npm run install:all
```

2. Run the backend in dev mode:

```bash
cd backend
npm run start:dev
```

3. Run the frontend in dev mode:

```bash
cd frontend
npm run dev
```

4. Run Electron when you want to test the desktop experience:

```bash
cd electron-app
npm run start
```

## Build Flow

From the repository root:

```bash
npm run build
```

This will:

- build the frontend static export,
- build the NestJS backend,
- copy the generated assets into `electron-app`,
- prepare Electron for desktop execution.

## Useful Notes

- Frontend output is static because the Electron app serves exported files locally.
- Backend data is persisted in SQLite.
- Electron uses `contextIsolation` and a limited preload API for safety.
- If the frontend cannot reach the backend, verify the backend URL and port first.

