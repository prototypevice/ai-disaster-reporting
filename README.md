# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Landing page and demo auth

This project now includes a simple interactive landing page and a demo login/register flow.

- The landing page (`src/components/LandingPage.jsx`) explains the app and provides CTAs to log in, register, or try a guest demo.
- The auth form (`src/components/AuthForm.jsx`) implements a small client-only login/register UI for demo purposes and stores a lightweight user object in `localStorage` under the key `adr_user`.

How to try:

1. Start the dev server: `npm run dev`
2. Open http://localhost:5173 (or the address Vite prints). You should see the landing page.
3. Use "Try demo (guest)" to proceed without creating an account, or use Log in / Create account to simulate authentication.

Notes:

- This is a demo-only auth flow (no backend). For production, replace the client-side storage with a real auth backend.
- Styling files are in `src/components/styles/landing.css`.

Backend (new)

This workspace now includes a small Express + SQLite backend in the `server/` folder. It provides endpoints for registration, login and reports storage.

Quick start for development:

1. In one terminal, install and run the backend:

```bash
cd server
npm install
npm run start
```

2. In another terminal, start the frontend dev server (Vite proxies `/api` to the backend):

```bash
cd ..
npm install
npm run dev
```

3. Open the Vite URL (usually http://localhost:5173). The landing page will use the backend for auth and report persistence.

Notes:
- The backend stores data in `server/data/db.sqlite` (SQLite file).
- For production use, change the JWT secret by setting `JWT_SECRET` in the environment when running the backend.

