# Local setup

## Backend

Install Node.js compatible with the project dependencies. Create a Firebase project with Firestore enabled and obtain a service-account key. Keep the key outside the repository.

```bash
cd backend
cp .env.example .env
npm ci
```

Edit `.env` with the Firebase project ID, client email, private key and two distinct random JWT secrets. Set `CLIENT_URL` to the frontend origin. The server converts escaped newlines in `FIREBASE_PRIVATE_KEY`. Run `npm run dev` and check `http://localhost:5000/health`.

On PowerShell use `Copy-Item .env.example .env`. Never commit the resulting file.

## Dashboard

From the repository root in a separate terminal

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Set `VITE_API_URL` to the backend URL including `/api`. Open the URL printed by Vite. Register against the configured backend or choose the sample-data demo.

## Local device panel

Follow [the firmware guide](firmware/README.md) to install the board package and Edge Impulse library, configure Wi-Fi privately and flash the board.

```bash
cd control-panel
npm install
npm run dev
```

Enter the device address shown in Serial Monitor. The browser must be able to reach the ESP32 over the local network. Cloud reporting requires a separate integration that sends energy or occupancy records to the backend.
