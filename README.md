# PulseWorks AI

A simple, beginner-friendly React + Vite starter for managing AI workflow tasks.

## Setup (This Repository)

Run these commands in the repository root:

```bash
# 1. Install dependencies
npm install

# 2. Copy the example environment file and edit as needed
cp .env.example .env

# 3. Start the local development server
npm run dev
```

## Creating a Fresh Project From Scratch (Reference)

If you were starting an empty folder (do not run inside this repo):

```bash
npm create vite@latest pulseworks-ai -- --template react
cd pulseworks-ai
npm install
npm install zod
```

## Available Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Build the app for production into `dist/`
- `npm run preview` — Preview the production build locally

## Environment Variables

| Variable | Description |
| --- | --- |
| `VITE_SYSTEM_BANNER` | Message displayed in the top system banner. Leave empty to hide the banner. |
| `VITE_TASKS_API_URL` | Public API URL used to load initial tasks on the Tasks page. |
