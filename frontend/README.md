# EduSave v2.0 — Frontend

AI-Powered Smart Classroom Energy Management System — dashboard frontend.

This is the **UI only**. All data is mock/dummy data in `src/data/mockData.ts`, ready to be swapped for real API calls when the backend (ESP32-S3 camera pipeline) is ready.

## Tech Stack
React 19 (Vite) · TypeScript · Tailwind CSS · Radix UI (shadcn-style components) · React Router · Recharts · Lucide Icons

## Getting Started

```bash
npm install
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`). Log in with **any email and password** — auth is mocked, there's no backend yet.

```bash
npm run build     # production build -> dist/
npm run preview   # preview the production build locally
```

## Project Structure

```
src/
  components/
    ui/          shadcn-style primitives (button, card, dialog, switch, tabs...)
    layout/      Sidebar, Navbar, AppLayout
    dashboard/   StatCard, ChartCard, ActivityPanel, QuickActions
    classroom/   ClassroomCard
    devices/     DeviceCard
    shared/      StatusBadge, LoadingSpinner, EmptyState, Modal, ConfirmationDialog, ProtectedRoute
  pages/         Login, Dashboard, Classrooms, ClassroomDetails, Analytics, Devices, Settings
  context/       ThemeContext (dark/light), AuthContext (mock login)
  data/          mockData.ts — all dummy JSON data lives here
  types/         shared TypeScript interfaces (Classroom, DeviceInfo, etc.)
  lib/           utils.ts (cn helper)
```

## Where to plug in the backend later

- `src/context/AuthContext.tsx` — replace the mock `login()` with a real API call.
- `src/data/mockData.ts` — replace static arrays with data fetched from your API/WebSocket (e.g. in a `useEffect` or React Query hook per page).
- Live device control switches (lights/fans in `ClassroomDetails.tsx`, Quick Actions in `Dashboard.tsx`) currently just update local UI state — wire these to your relay-control API endpoints.

## Design Notes

- Color tokens live in `tailwind.config.js` and `src/index.css` (CSS variables drive dark mode).
- Glassmorphism cards use the `.glass-card` utility class defined in `src/index.css`.
- Dark mode toggles a `.dark` class on `<html>`, persisted to `localStorage`.
