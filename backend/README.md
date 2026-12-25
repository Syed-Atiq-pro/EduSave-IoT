# EduSave backend

The Express API stores users, classrooms, energy readings and occupancy logs in Firestore. It uses bcrypt for password hashing, JWTs for authentication, and Socket.IO for event delivery.

## Setup

```bash
cp .env.example .env
npm ci
npm run dev
```

Configure Firebase service-account fields and distinct JWT secrets in `.env` before starting. See [the full setup guide](../SETUP.md). Use `npm start` to run without the development watcher. The default health endpoint is `GET /health`.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | Create or authenticate an account |
| POST | `/api/auth/refresh` | Refresh an access token |
| GET | `/api/auth/profile` | Read the current profile |
| GET, POST | `/api/classrooms` | List or create classrooms |
| GET, PUT, DELETE | `/api/classrooms/:id` | Read, update or delete a classroom |
| POST | `/api/energy`, `/api/energy/occupancy` | Submit energy or occupancy records |
| GET | `/api/energy/today`, `/weekly`, `/monthly`, `/total`, `/savings` | Read summaries under the energy prefix |

Protected routes require a bearer token. Consult route and validator files for request fields. Review authorization and data isolation before deploying with real institutional data.

## Layout

`src/app.js` configures middleware and routes. Controllers handle HTTP responses, services access Firestore, and `server.js` starts the HTTP and Socket.IO servers.
