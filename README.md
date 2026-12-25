# EduSave-IoT — Smart Classroom Energy Management System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-16a34a?style=for-the-badge&logo=github)](https://syed-atiq-pro.github.io/EduSave-IoT/)
[![ESP32-S3](https://img.shields.io/badge/Hardware-ESP32--S3%20AI%20Cam-ef4444?style=for-the-badge&logo=espressif)](firmware/)
[![React](https://img.shields.io/badge/Dashboard-React%20%2B%20TypeScript-61dafb?style=for-the-badge&logo=react)](frontend/)
[![Node.js](https://img.shields.io/badge/Backend-Express%20%2B%20Firebase-339933?style=for-the-badge&logo=node.js)](backend/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

**EduSave** is an AI-powered IoT classroom energy management system built by **Team 13 (PSCMR College of Engineering & Technology, Vijayawada)**. It combines **on-device Edge Impulse person detection** on a **DFRobot ESP32-S3 AI Camera** with **relay-controlled fan/light automation**, a **local Wi-Fi control panel**, and a **full-stack analytics platform** (React + TypeScript + Node.js/Express + Socket.IO + Firebase Firestore).

## Live Dashboard Demo

- **Web Dashboard:** [https://syed-atiq-pro.github.io/EduSave-IoT/](https://syed-atiq-pro.github.io/EduSave-IoT/)
- Click **"Explore Live Demo (Sample Data)"** on the login page to explore the Dashboard, Classrooms, Analytics charts, Devices, and Settings immediately without needing a backend server.

## Repository Structure

| Folder | Description |
| :--- | :--- |
| [`firmware/`](firmware/) | DFRobot ESP32-S3 AI Camera (OV3660) Arduino sketch with Edge Impulse inference, relay/LED control, and HTTP API |
| [`control-panel/`](control-panel/) | Lightweight React + Vite local Wi-Fi dashboard talking directly to the ESP32 (`GET /api/status`, `POST /api/control`) |
| [`frontend/`](frontend/) | EduSave v2.0 campus dashboard (React 19, TypeScript, Tailwind CSS, Recharts, Radix UI) |
| [`backend/`](backend/) | Node.js/Express REST API + Socket.IO + Firebase Admin SDK (JWT auth, classrooms, energy logs & savings) |
| [`docs/`](docs/) | Project report PDF, presentation deck, system chart, and hardware prototype photos |

## System Architecture

```mermaid
flowchart LR
    Cam[DFRobot ESP32-S3 AI Cam\nOV3660 + Edge Impulse 96x96] -->|GPIO 3| LED[Detection LED]
    Cam -->|GPIO 43 Active-Low| Relay[Relay Module\nFan / Lights]
    Cam -->|Local Wi-Fi HTTP API| Panel[control-panel/\nReact Device Control]
    API[backend/\nExpress + Socket.IO] --> DB[(Firebase Firestore)]
    Dash[frontend/\nEduSave v2.0 Dashboard] -->|REST + JWT| API
```

## Hardware Execution Photos

| Team Prototype Demo | Live Evaluation |
| :---: | :---: |
| ![Team Hardware Demo](docs/photos/team-hardware-demo.jpg) | ![Live Evaluation](docs/photos/live-evaluation.jpg) |

| Prototype Testing 1 | Prototype Testing 2 |
| :---: | :---: |
| ![Hardware Testing 1](docs/photos/hardware-testing-1.jpg) | ![Hardware Testing 2](docs/photos/hardware-testing-2.jpg) |

## Quick Start

### 1. EduSave v2.0 Backend (`backend/`)
```bash
cd backend
cp .env.example .env   # Fill in JWT secrets & your Firebase service account values
npm install
npm run dev            # Runs on http://localhost:5000
```
> **Security Note:** Never commit `.env` files or Firebase service-account JSON keys. They are blocked by `.gitignore`.

### 2. EduSave v2.0 Web Dashboard (`frontend/`)
```bash
cd frontend
cp .env.example .env   # Points to http://localhost:5000/api
npm install
npm run dev            # Runs on http://localhost:5173
```

### 3. Hardware Control Panel (`control-panel/`)
```bash
cd control-panel
npm install
npm run dev
```
Flash [`firmware/DFRobot_Person_Detection.ino`](firmware/DFRobot_Person_Detection.ino) to your ESP32-S3 (see [`firmware/README.md`](firmware/README.md) for pin map and model details), enter the ESP32 IP printed on Serial Monitor, and switch between **AUTO** and **MANUAL** modes live!

## Documentation

- [Community Service Project Report — Team 13 (PDF)](docs/EDUSAVE-Report.pdf)
- [Presentation Deck (PPTX)](docs/EDUSAVE-Presentation.pptx)
- [System Chart (PDF)](docs/EDUSAVE-System-Chart.pdf)
- [Full Setup Guide](SETUP.md)

## Credits

- **Team 13 (B.Tech CSE IoT, PSCMR CET, Vijayawada — 2026–2027):**
  - Syed Atiq (`24KT1A4953`)
  - Aavula Meghana (`24KT1A4901`)
  - V. Shanmukha Sai Balaji (`24KT1A4962`)
  - K. Pal Vilsan (`24KT1A4930`)
- **Project Guide:** Mrs. M. Nikhita, Assistant Professor
