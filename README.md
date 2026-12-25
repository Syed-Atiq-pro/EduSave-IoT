# EduSave-IoT

**An IoT classroom energy management prototype with on-device person detection and a web dashboard.**

![EduSave project banner](docs/portfolio-banner.svg)

![ESP32-S3](https://img.shields.io/badge/ESP32--S3-E7352C?logo=espressif&logoColor=white) ![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB) ![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white) [![MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

[Open the hosted dashboard](https://syed-atiq-pro.github.io/EduSave-IoT/)

## Overview

EduSave explores how classroom occupancy can inform fan and light control. A DFRobot ESP32-S3 AI Camera runs an Edge Impulse classifier and controls a relay. A local control panel communicates with the device over Wi-Fi. A separate web dashboard and Express API provide classroom and energy reporting workflows.

## System architecture

```mermaid
flowchart LR
    C[ESP32-S3 camera] --> I[Edge Impulse inference]
    I --> R[Relay and status LED]
    P[Local control panel] <-->|HTTP status and control| C
    D[React dashboard] <-->|REST and JWT| A[Express API]
    A --> F[(Cloud Firestore)]
    A --- S[Socket.IO server]
```

The firmware exposes `GET /api/status` and `POST /api/control` on the local network. Auto mode follows the detection result. Manual mode accepts relay commands. The cloud dashboard and local panel are separate applications. The firmware does not establish an automatic cloud telemetry pipeline in this repository.

## Components

| Path | Responsibility |
| --- | --- |
| [firmware/](firmware/README.md) | Arduino sketch, camera capture, inference, GPIO and HTTP endpoints |
| [control-panel/](control-panel/) | React/Vite local device status and manual/automatic control |
| [frontend/](frontend/) | React/TypeScript dashboard, classrooms, analytics, devices and settings |
| [backend/](backend/README.md) | Express routes, JWT authentication, Firestore services and Socket.IO |
| [docs/](docs/) | Project report, presentation, system chart and prototype photos |

## Hardware and inference

The firmware targets the DFRobot ESP32-S3 AI Camera with OV3660 and PSRAM. Install the ESP32 Arduino board package and your exported `Person_Detection_inferencing` library. The model library is not bundled. The documented model uses 96 × 96 RGB input, a person threshold of 0.60 and a 700 ms inference interval.

| Connection | GPIO | Notes |
| --- | --- | --- |
| Detection LED | 3 | High on detection |
| Relay input | 43 | Active low |
| Camera | Board-specific | Pin assignments are in the sketch and [firmware guide](firmware/README.md) |

```mermaid
flowchart LR
    B[ESP32-S3 GPIO 3] --> L[Detection LED]
    B2[ESP32-S3 GPIO 43] --> R[Relay module input]
    R --> S[Rated external switching circuit]
```

Connect only the relay module control input to the GPIO. Use correctly rated isolation and switching hardware for external loads. Have qualified personnel handle mains wiring.

Dashboard screenshots are not included in the repository. See the [capture guide](docs/screenshot-guide.md) for adding them.

## Prototype photos

| Team hardware demo | Evaluation |
| --- | --- |
| ![Team hardware demo](docs/photos/team-hardware-demo.jpg) | ![Live evaluation](docs/photos/live-evaluation.jpg) |

| Hardware testing | Hardware testing |
| --- | --- |
| ![Hardware testing 1](docs/photos/hardware-testing-1.jpg) | ![Hardware testing 2](docs/photos/hardware-testing-2.jpg) |

## Run the web components

Use a Node.js version compatible with each package and its Vite version. Run each component in a separate terminal from the repository root.

```bash
cd backend
cp .env.example .env
# Set Firebase service-account fields and distinct JWT secrets in .env
npm ci
npm run dev
```

The backend defaults to port 5000. Configure `PORT`, `CLIENT_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY`. Keep the private key and secrets out of version control.

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Set `VITE_API_URL` to the backend API address, such as `http://localhost:5000/api`. Register or sign in against the configured backend. The demo option uses sample data and does not require a backend.

```bash
cd control-panel
npm install
npm run dev
```

Flash the sketch following the [firmware guide](firmware/README.md), configure Wi-Fi privately, and enter the device address in the control panel. The browser and device must be able to communicate on the local network.

## API overview

Backend routes are under `/api`. Authentication provides `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh` and `GET /auth/profile`. Classroom routes support listing, creation, retrieval, updates and deletion under `/classrooms`. Energy routes include `POST /energy`, `POST /energy/occupancy` and `GET /energy/{today,weekly,monthly,total,savings}`. Protected routes require a bearer token. Check the route files for validation requirements.

The local device API accepts compact JSON such as `{"mode":"manual","relay":true}` or `{"mode":"auto"}`.

## Security and limitations

Keep service-account keys, JWT secrets and Wi-Fi credentials out of Git. The local device API is intended for a trusted network and has no application authentication in the sketch. Do not expose it directly to the internet. The hosted dashboard demo uses sample data. Hardware state and cloud reporting are separate integrations.

## Documentation

[Setup guide](SETUP.md) · [System chart](docs/EDUSAVE-System-Chart.pdf) · [Report](docs/EDUSAVE-Report.pdf) · [Presentation](docs/EDUSAVE-Presentation.pptx) · [License](LICENSE) · [Security](SECURITY.md)

## Credits

Team 13 — Syed Atiq, Aavula Meghana, V. Shanmukha Sai Balaji and K. Pal Vilsan. Project guide — Mrs. M. Nikhita. [Syed Atiq](https://github.com/Syed-Atiq-pro) · [LinkedIn](https://www.linkedin.com/in/atiq-syed-159b6b372)
