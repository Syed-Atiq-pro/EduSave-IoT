# EduSave dashboard

The React and TypeScript dashboard provides classroom, energy analytics, device and settings views. It calls the Express API for supported data flows and offers a sample-data demo session.

## Run locally

```bash
cp .env.example .env
npm ci
npm run dev
```

Set `VITE_API_URL` to the backend API address, such as `http://localhost:5000/api`. See [the full setup guide](../SETUP.md). Use `npm run build` to type-check and build, and `npm run preview` to serve the build locally.

## Layout

- `src/pages/` contains dashboard views.
- `src/components/` contains shared interface components.
- `src/context/` manages authentication and theme state.
- `src/lib/api.ts` contains API and demo-session helpers.
- `src/data/mockData.ts` contains sample data.

The hosted Pages build does not host the backend. Local device control is provided separately by `control-panel/`.
