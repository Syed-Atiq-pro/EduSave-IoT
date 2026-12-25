# EduSave v2.0 — Full Project (Backend + Frontend)

This folder has both halves of the project:
- `backend/` — Node.js/Express API + Firebase Firestore
- `frontend/` — React dashboard

## IMPORTANT — one thing you must redo

For security, your Firebase credentials and JWT secrets were **not** saved into
this package. You'll need to re-create `backend/.env` yourself. This takes
2 minutes.

### Step 1 — Create `backend/.env`

Copy `backend/.env.example` to `backend/.env`, then fill in:

```
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

JWT_SECRET=<any long random string>
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=<a different long random string>
JWT_REFRESH_EXPIRES_IN=7d

FIREBASE_PROJECT_ID=edusave-81f63
FIREBASE_CLIENT_EMAIL=<from your Firebase service account JSON>
FIREBASE_PRIVATE_KEY="<from your Firebase service account JSON, keep the \n characters>"
```

Get the Firebase values from **Firebase Console → Project Settings → Service
Accounts → Generate new private key** (recommended: generate a fresh key
rather than reusing the old one, since the old one was shared in chat
earlier).

The `frontend/.env` is already included — it just points to
`http://localhost:5000/api`, no secrets involved there.

### Step 2 — Install & run both

Two separate terminals:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Backend runs on `http://localhost:5000`, frontend on `http://localhost:5173`.

### Step 3 — Verify

Visit `http://localhost:5000/health` — should show a JSON success message.
Then open `http://localhost:5173` in your browser and register a new account
through the UI (your old accounts are gone since this is a fresh Firestore
project unless you're pointing at the same `edusave-81f63` project — in that
case your old data is still there).
