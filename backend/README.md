# EduSave v2.0 — Backend (Phase 2, Step 1)

AI-Powered Smart Classroom Energy Management System — backend foundation.

This backend receives occupancy/energy data, stores it in Firebase Firestore,
and pushes real-time updates over Socket.IO. The AI detection (YOLOv8 on the
ESP32-S3 camera) is **not** part of this phase — this backend is just the
foundation it will later talk to.

---

## 1. Folder Structure

```
edusave-v2-backend/
├── src/
│   ├── config/
│   │   ├── firebase.js       # Initializes Firebase Admin SDK, exports `db`
│   │   └── socket.js         # Sets up Socket.IO, exposes emit helpers
│   ├── controllers/
│   │   ├── auth.controller.js       # register, login, refresh, profile
│   │   ├── classroom.controller.js  # classroom CRUD
│   │   └── energy.controller.js     # energy logs, occupancy, reports
│   ├── middleware/
│   │   ├── auth.middleware.js  # JWT verification (protect, restrictTo)
│   │   └── error.middleware.js # 404 handler + centralized error handler
│   ├── models/                 # (reserved for future use — Firestore is
│   │                              schemaless, so data shape lives in services)
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── classroom.routes.js
│   │   └── energy.routes.js
│   ├── services/
│   │   ├── auth.service.js      # user Firestore reads/writes, JWT signing
│   │   ├── classroom.service.js # classroom Firestore reads/writes
│   │   └── energy.service.js    # energy/occupancy logs + report math
│   ├── utils/
│   │   ├── apiResponse.js  # sendSuccess / sendError / ApiError
│   │   ├── asyncHandler.js # wraps async routes, forwards errors
│   │   ├── constants.js    # Firestore collection names, roles, tariff rate
│   │   ├── logger.js       # console logger with levels + timestamps
│   │   └── validators.js   # express-validator rule chains
│   └── app.js               # Express app: middleware + routes (no listen())
├── server.js                 # Creates HTTP server, attaches Socket.IO, listens
├── .env.example               # Copy to .env and fill in real values
├── package.json
└── README.md
```

**Why controllers/services are split:** controllers handle HTTP concerns
(request/response, status codes). Services handle Firestore reads/writes and
business logic. This means you can reuse `energy.service.js` later from a
cron job or the AI module without duplicating logic.

---

## 2. Installation & Running Locally

**Requirements:** Node.js 18+ and a free [Firebase](https://firebase.google.com) project.

```bash
# 1. Install dependencies
cd edusave-v2-backend
npm install

# 2. Set up environment variables
cp .env.example .env
# then edit .env with your real values (see Section 3)

# 3. Run in development (auto-restarts on file changes)
npm run dev

# OR run in production mode
npm start
```

Once running, check it's alive:

```bash
curl http://localhost:5000/health
```

---

## 3. Connecting Firebase

1. Go to the [Firebase Console](https://console.firebase.google.com/) → create a
   free project (Spark plan — no credit card needed for Firestore's free tier).
2. Enable **Firestore Database** (Build → Firestore Database → Create database
   → start in test mode for local dev, lock it down with security rules before
   going live).
3. Go to **Project Settings → Service Accounts → Generate new private key**.
   This downloads a JSON file — **never commit this file to GitHub.**
4. From that JSON file, copy three values into your `.env`:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY` (keep it wrapped in quotes; keep
     the `\n` characters exactly as they appear in the JSON file)
5. Fill in `JWT_SECRET` and `JWT_REFRESH_SECRET` with any long random strings
   (e.g. run `openssl rand -hex 32` twice).

Firestore collections (`users`, `classrooms`, `energy_logs`,
`occupancy_logs`, `system_logs`) are created automatically the first time
data is written to them — you don't need to create them manually.

---

## 4. Testing the APIs with Postman

Base URL: `http://localhost:5000/api`

**Step 1 — Register a user:**
```
POST /api/auth/register
Body (JSON):
{
  "name": "Syed Atiq",
  "email": "syed@example.com",
  "password": "test1234",
  "role": "admin"
}
```
Copy the `accessToken` from the response.

**Step 2 — Authenticate future requests:**
In Postman, go to the `Authorization` tab → type `Bearer Token` → paste the
`accessToken`. (Or manually add header `Authorization: Bearer <token>`.)

**Step 3 — Create a classroom:**
```
POST /api/classrooms
{
  "classroomName": "CSE-301",
  "totalFans": 4,
  "totalLights": 6,
  "totalZones": 2,
  "building": "Block A",
  "floor": 3
}
```
Copy the `classroomId` from the response for the next steps.

**Step 4 — Log energy/occupancy data (simulating the ESP32 for now):**
```
POST /api/energy
{
  "classroomId": "<paste classroomId>",
  "unitsConsumed": 0.75,
  "lightsOn": 3,
  "fansOn": 2,
  "occupancy": 18
}
```

**Step 5 — Pull reports:**
```
GET /api/energy/today?classroomId=<id>
GET /api/energy/weekly?classroomId=<id>
GET /api/energy/monthly?classroomId=<id>
GET /api/energy/total?classroomId=<id>
GET /api/energy/savings?classroomId=<id>
```

**Step 6 — Watch real-time events:** connect a Socket.IO client (or the
[Socket.IO client tester](https://amritb.github.io/socketio-client-tool/))
to `http://localhost:5000` and listen for `occupancy-update` and
`energy-update` events while you POST new logs from Postman.

---

## 5. Full API List

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create a new account |
| POST | `/api/auth/login` | No | Log in, get access + refresh tokens |
| POST | `/api/auth/refresh` | No | Exchange refresh token for new tokens |
| GET | `/api/auth/profile` | Yes | Get the logged-in user's profile |
| POST | `/api/classrooms` | Yes | Create a classroom |
| GET | `/api/classrooms` | Yes | List all classrooms |
| GET | `/api/classrooms/:id` | Yes | Get one classroom |
| PUT | `/api/classrooms/:id` | Yes | Update a classroom |
| DELETE | `/api/classrooms/:id` | Yes | Delete a classroom |
| POST | `/api/energy` | Yes | Save an energy reading (broadcasts `energy-update`) |
| POST | `/api/energy/occupancy` | Yes | Save an occupancy reading (broadcasts `occupancy-update`) |
| GET | `/api/energy/today` | Yes | Today's energy usage |
| GET | `/api/energy/weekly` | Yes | Last 7 days, day-by-day |
| GET | `/api/energy/monthly` | Yes | Current month's usage |
| GET | `/api/energy/total` | Yes | All-time units consumed |
| GET | `/api/energy/savings` | Yes | Estimated money saved (last 30 days) |
| GET | `/health` | No | Server health check |

All `GET /api/energy/*` routes accept an optional `?classroomId=` query
param to filter to one classroom; omit it for the total across all rooms.

---

## 6. Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Port the server listens on (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `CLIENT_URL` | Frontend URL, used for CORS + Socket.IO |
| `JWT_SECRET` | Secret for signing access tokens |
| `JWT_EXPIRES_IN` | Access token lifetime (e.g. `1d`) |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token lifetime (e.g. `7d`) |
| `FIREBASE_PROJECT_ID` | From your Firebase service account JSON |
| `FIREBASE_CLIENT_EMAIL` | From your Firebase service account JSON |
| `FIREBASE_PRIVATE_KEY` | From your Firebase service account JSON |

---

## 7. npm Packages Used & Why

| Package | Why it's here |
|---|---|
| `express` | The web framework routing all API requests |
| `firebase-admin` | Server-side SDK to read/write Firestore |
| `socket.io` | Real-time push of occupancy/energy updates to the frontend |
| `jsonwebtoken` | Signs and verifies JWTs for authentication |
| `bcrypt` | One-way hashes passwords before storing them |
| `dotenv` | Loads `.env` file into `process.env` |
| `cors` | Allows the frontend (different origin) to call this API |
| `helmet` | Sets secure HTTP headers by default |
| `morgan` | Logs every incoming HTTP request to the console |
| `express-validator` | Validates/sanitizes request bodies before they hit a controller |
| `express-rate-limit` | Throttles requests to prevent brute-force/abuse |
| `uuid` | Generates unique IDs for classrooms, logs, and users |
| `multer` | Ready for future file-upload endpoints (e.g. classroom photos) |
| `nodemon` (dev only) | Auto-restarts the server on file changes while coding |

---

## 8. Future AI Integration (Phase 3+)

This backend is intentionally built so the following can be added without
restructuring anything:

- **ESP32-S3 + YOLOv8 occupancy detection:** the device will authenticate
  (its own JWT or an API key — recommend adding an `apiKey` middleware
  variant of `protect` for machine clients) and call
  `POST /api/energy/occupancy` and `POST /api/energy` on a timer.
- **Automated light/fan control:** a new `services/automation.service.js`
  can read the latest occupancy log and decide on/off states, then push
  commands to the ESP32 (e.g. via MQTT or a dedicated `/api/devices/:id/command`
  endpoint).
- **Analytics dashboard:** the existing report endpoints
  (`/today`, `/weekly`, `/monthly`, `/savings`) are already shaped for
  chart libraries — no backend changes needed to plug in a frontend chart.
- **Mobile app / admin dashboard:** both can reuse every existing endpoint
  as-is, since auth is stateless JWT (no server-side sessions to manage).

---

## 9. Notes on What's Deliberately Left Out (Phase 2 scope)

- No YOLOv8 / AI detection code — that's Phase 3.
- No device-specific API key auth yet — for now, use a regular JWT (register
  a "device" user) to test the ESP32-facing endpoints.
- No Firestore security rules file — since all writes go through this
  backend (using the Admin SDK, which bypasses rules), lock down Firestore
  rules to deny all direct client access when you go to production.
