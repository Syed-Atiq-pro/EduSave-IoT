# ESP32-S3 firmware

The Arduino sketch targets a DFRobot ESP32-S3 AI Camera with OV3660 and PSRAM. It captures frames, runs the exported Edge Impulse person classifier, and controls a detection LED and an active-low relay input.

## Prepare and flash

1. Install the ESP32 Arduino board package and select the matching DFRobot board with PSRAM enabled.
2. Install an exported Edge Impulse Arduino library providing `Person_Detection_inferencing.h`. The model library is not included.
3. Set `WIFI_SSID` and `WIFI_PASSWORD` locally in the sketch. Keep those values out of commits.
4. Upload `DFRobot_Person_Detection.ino` and open Serial Monitor at 115200 baud.
5. Enter the printed IP address in the local control panel.

## Connections

| Signal | GPIO |
| --- | --- |
| Detection LED | 3 |
| Relay control input | 43, active low |

Camera pin assignments are defined in the sketch. Verify the board revision and relay input compatibility before wiring. Use rated isolation and qualified personnel for mains loads. Never connect a load directly to a GPIO.

## Device API

`GET /api/status` returns detection and relay state. `POST /api/control` accepts compact JSON such as `{"mode":"auto"}` or `{"mode":"manual","relay":true}`. The parser checks compact string patterns, so preserve the shown formatting.

The sketch uses a 0.60 person threshold and a 700 ms inference interval. The local API has no application authentication. Keep it on a trusted network.
