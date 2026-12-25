# ESP32-S3 Firmware — DFRobot AI Camera Person Detection

`DFRobot_Person_Detection.ino` runs on-device **Edge Impulse** person detection on the **DFRobot ESP32-S3 AI Camera V1.1 (OV3660)**, drives a status LED and active-low fan/light relay, and exposes a local Wi-Fi HTTP API for the React control panel.

## Hardware Pin Map

| Signal | GPIO | Notes |
| :--- | :---: | :--- |
| Detection LED | `GPIO 3` | HIGH when person detected |
| Relay Input (`IN`) | `GPIO 43` | **ACTIVE LOW** (`RELAY_ACTIVE_LOW true`) |
| Camera `XCLK` | `GPIO 5` | 20 MHz |
| Camera `SDA` / `SCL` | `GPIO 8` / `9` | SCCB I²C |
| Camera `VSYNC` / `HREF` / `PCLK` | `GPIO 1` / `2` / `15` | Sync signals |
| Camera `Y2..Y9` | `4, 6, 7, 14, 17, 21, 18, 16` | 8-bit parallel data |

> **Safety Warning:** Never connect a fan or AC load directly to GPIO 43. GPIO 43 drives the **relay module control input (`IN`)** only. Switch external load power through the relay's `COM`/`NO` terminals using properly rated hardware.

## Edge Impulse Model Specs

Exported from the `Person_Detection_inferencing` Arduino library (v1.0.2, Edge Impulse Studio v1.53.5):
- **Model Type:** Image classification (INT8 quantized TFLite)
- **Input Size:** `96 × 96` RGB (`27,648` features)
- **Labels:** `["non_person", "person"]`
- **Threshold:** `0.60` (`PERSON_THRESHOLD`)
- **Interval:** `700 ms`

> **Note:** The raw Edge Impulse SDK ZIP (~5.5 MB, licensed under Edge Impulse ToS) is not bundled directly inside this repository. Export your own Arduino library from Edge Impulse and install it in `Arduino/libraries/` with header `Person_Detection_inferencing.h`.

## Local HTTP API (Port 80)

| Method | Endpoint | Body / Response |
| :--- | :--- | :--- |
| `GET` | `/api/status` | `{"connected":true,"mode":"AUTO","personDetected":true,"confidence":0.87,"relayOn":true,"ledOn":true,"ip":"192.168.1.50"}` |
| `POST` | `/api/control` | `{"mode":"auto"}` or `{"mode":"manual","relay":true}` |

## Flashing Steps

1. Install the ESP32 Arduino board package and select the **DFRobot ESP32-S3 AI Camera** profile (with **PSRAM enabled**).
2. Install your exported `Person_Detection_inferencing` library into `Arduino/libraries/`.
3. Update `WIFI_SSID` and `WIFI_PASSWORD` inside `DFRobot_Person_Detection.ino`.
4. Upload and open Serial Monitor at `115200` baud to read the ESP32's IP address.
5. Open `control-panel/`, enter `http://<ESP32-IP>`, and click **Save**.
