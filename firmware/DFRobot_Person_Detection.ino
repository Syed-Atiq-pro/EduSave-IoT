/*
  DFRobot ESP32-S3 AI Camera V1.1 (OV3660)
  Edge Impulse Person Detection + Wi-Fi HTTP API + relay + LED

  GPIOs retained from the user's existing project:
    Camera: XCLK 5, SDA 8, SCL 9, VSYNC 1, HREF 2, PCLK 15
            Y2..Y9 = 4, 6, 7, 14, 17, 21, 18, 16
    Detection LED: GPIO 3
    Relay input: GPIO 43 (ACTIVE LOW relay module)

  Install:
    - ESP32 board package (select the matching DFRobot ESP32-S3 board/profile)
    - Edge Impulse Arduino library exported for this project
  Copy the generated Edge Impulse library into Arduino/libraries.
  The header below must match your exported library name.
*/

#include <WiFi.h>
#include <WebServer.h>
#include "esp_camera.h"
#include "img_converters.h"
#include "Person_Detection_inferencing.h"

// -------- Wi-Fi: CHANGE THESE --------
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// -------- GPIO CONFIG: KEEP AS WIRED --------
#define DETECTION_LED_PIN 3
#define RELAY_PIN 43
#define RELAY_ACTIVE_LOW true

// Camera pin map from the existing project
#define PWDN_GPIO_NUM    -1
#define RESET_GPIO_NUM   -1
#define XCLK_GPIO_NUM     5
#define SIOD_GPIO_NUM     8
#define SIOC_GPIO_NUM     9
#define Y9_GPIO_NUM      16
#define Y8_GPIO_NUM      18
#define Y7_GPIO_NUM      21
#define Y6_GPIO_NUM      17
#define Y5_GPIO_NUM      14
#define Y4_GPIO_NUM       7
#define Y3_GPIO_NUM       6
#define Y2_GPIO_NUM       4
#define VSYNC_GPIO_NUM    1
#define HREF_GPIO_NUM     2
#define PCLK_GPIO_NUM    15

WebServer server(80);

enum ControlMode { MODE_AUTO, MODE_MANUAL };
ControlMode controlMode = MODE_AUTO;

bool personDetected = false;
bool manualRelayOn = false;
bool relayOn = false;
float personConfidence = 0.0f;
unsigned long lastInferenceMs = 0;
const unsigned long INFERENCE_INTERVAL_MS = 700;
const float PERSON_THRESHOLD = 0.60f;

uint8_t *rgbFrame = nullptr;
size_t rgbFrameBytes = 0;

void setRelay(bool on) {
  relayOn = on;
  const uint8_t level = RELAY_ACTIVE_LOW ? (on ? LOW : HIGH) : (on ? HIGH : LOW);
  digitalWrite(RELAY_PIN, level);
}

void updateOutputs() {
  bool requestedRelay = (controlMode == MODE_AUTO) ? personDetected : manualRelayOn;
  setRelay(requestedRelay);
  digitalWrite(DETECTION_LED_PIN, personDetected ? HIGH : LOW);
}

bool initCamera() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sccb_sda = SIOD_GPIO_NUM;
  config.pin_sccb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_QVGA;
  config.jpeg_quality = 12;
  config.fb_count = 1;
  config.grab_mode = CAMERA_GRAB_WHEN_EMPTY;
  config.fb_location = CAMERA_FB_IN_PSRAM;

  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed: 0x%x\n", err);
    return false;
  }
  sensor_t *sensor = esp_camera_sensor_get();
  if (sensor) {
    sensor->set_framesize(sensor, FRAMESIZE_QVGA);
  }
  return true;
}

// Edge Impulse image models expect one packed RGB888 value per pixel.
// JPEG is decoded to RGB888, then nearest-neighbour resized to model dimensions.
static int ei_get_rgb_data(size_t offset, size_t length, float *out_ptr) {
  const size_t totalPixels = (size_t)EI_CLASSIFIER_INPUT_WIDTH * EI_CLASSIFIER_INPUT_HEIGHT;
  if (!rgbFrame || offset + length > totalPixels) return -1;

  for (size_t i = 0; i < length; i++) {
    size_t p = offset + i;
    size_t x = p % EI_CLASSIFIER_INPUT_WIDTH;
    size_t y = p / EI_CLASSIFIER_INPUT_WIDTH;
    size_t srcX = x * 320 / EI_CLASSIFIER_INPUT_WIDTH;
    size_t srcY = y * 240 / EI_CLASSIFIER_INPUT_HEIGHT;
    size_t src = (srcY * 320 + srcX) * 3;
    uint8_t r = rgbFrame[src];
    uint8_t g = rgbFrame[src + 1];
    uint8_t b = rgbFrame[src + 2];
    out_ptr[i] = (float)((r << 16) | (g << 8) | b);
  }
  return 0;
}

void runPersonDetection() {
  camera_fb_t *fb = esp_camera_fb_get();
  if (!fb) {
    Serial.println("Camera capture failed");
    return;
  }

  // This sketch uses QVGA JPEG capture. Decode to RGB888.
  uint8_t *fullRgb = (uint8_t*)ps_malloc(320 * 240 * 3);
  if (!fullRgb) {
    esp_camera_fb_return(fb);
    Serial.println("Not enough PSRAM for RGB frame");
    return;
  }

  bool decoded = fmt2rgb888(fb->buf, fb->len, fb->format, fullRgb);
  esp_camera_fb_return(fb);
  if (!decoded) {
    free(fullRgb);
    Serial.println("JPEG decode failed");
    return;
  }

  if (!rgbFrame) {
    rgbFrameBytes = (size_t)EI_CLASSIFIER_INPUT_WIDTH * EI_CLASSIFIER_INPUT_HEIGHT * 3;
    rgbFrame = (uint8_t*)ps_malloc(rgbFrameBytes);
  }
  if (!rgbFrame) {
    free(fullRgb);
    Serial.println("Not enough PSRAM for model frame");
    return;
  }

  // Resize QVGA RGB888 to the model dimensions.
  for (size_t y = 0; y < EI_CLASSIFIER_INPUT_HEIGHT; y++) {
    for (size_t x = 0; x < EI_CLASSIFIER_INPUT_WIDTH; x++) {
      size_t sx = x * 320 / EI_CLASSIFIER_INPUT_WIDTH;
      size_t sy = y * 240 / EI_CLASSIFIER_INPUT_HEIGHT;
      size_t src = (sy * 320 + sx) * 3;
      size_t dst = (y * EI_CLASSIFIER_INPUT_WIDTH + x) * 3;
      rgbFrame[dst] = fullRgb[src];
      rgbFrame[dst + 1] = fullRgb[src + 1];
      rgbFrame[dst + 2] = fullRgb[src + 2];
    }
  }
  free(fullRgb);

  ei::signal_t signal;
  signal.total_length = (size_t)EI_CLASSIFIER_INPUT_WIDTH * EI_CLASSIFIER_INPUT_HEIGHT;
  signal.get_data = &ei_get_rgb_data;

  ei_impulse_result_t result = { 0 };
  EI_IMPULSE_ERROR err = run_classifier(&signal, &result, false);
  if (err != EI_IMPULSE_OK) {
    Serial.printf("run_classifier error: %d\n", err);
    return;
  }

  personDetected = false;
  personConfidence = 0.0f;

#if EI_CLASSIFIER_OBJECT_DETECTION == 1
  for (uint32_t i = 0; i < result.bounding_boxes_count; i++) {
    ei_impulse_result_bounding_box_t bb = result.bounding_boxes[i];
    if (bb.value > personConfidence) personConfidence = bb.value;
    if ((String(bb.label).equalsIgnoreCase("person")) && bb.value >= PERSON_THRESHOLD) {
      personDetected = true;
    }
  }
#else
  for (size_t i = 0; i < EI_CLASSIFIER_LABEL_COUNT; i++) {
    String label = String(result.classification[i].label);
    float value = result.classification[i].value;
    if (label.equalsIgnoreCase("person") && value > personConfidence) {
      personConfidence = value;
    }
  }
  personDetected = personConfidence >= PERSON_THRESHOLD;
#endif

  updateOutputs();
  Serial.printf("Person: %s | confidence: %.2f | relay: %s\n",
                personDetected ? "YES" : "NO",
                personConfidence,
                relayOn ? "ON" : "OFF");
}

void sendStatus() {
  String json = "{";
  json += "\"connected\":true,";
  json += "\"mode\":\"" + String(controlMode == MODE_AUTO ? "AUTO" : "MANUAL") + "\",";
  json += "\"personDetected\":" + String(personDetected ? "true" : "false") + ",";
  json += "\"confidence\":" + String(personConfidence, 3) + ",";
  json += "\"relayOn\":" + String(relayOn ? "true" : "false") + ",";
  json += "\"ledOn\":" + String(personDetected ? "true" : "false") + ",";
  json += "\"ip\":\"" + WiFi.localIP().toString() + "\"";
  json += "}";
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", json);
}

void handleControl() {
  if (!server.hasArg("plain")) {
    server.send(400, "application/json", "{\"error\":\"Missing JSON body\"}");
    return;
  }
  String body = server.arg("plain");
  body.toLowerCase();

  if (body.indexOf("\"mode\":\"auto\"") >= 0) {
    controlMode = MODE_AUTO;
  } else if (body.indexOf("\"mode\":\"manual\"") >= 0) {
    controlMode = MODE_MANUAL;
  }

  if (body.indexOf("\"relay\":true") >= 0 || body.indexOf("\"relay\":\"on\"") >= 0) {
    manualRelayOn = true;
  } else if (body.indexOf("\"relay\":false") >= 0 || body.indexOf("\"relay\":\"off\"") >= 0) {
    manualRelayOn = false;
  }

  updateOutputs();
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.send(200, "application/json", "{\"ok\":true}");
}

void handleOptions() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
  server.send(204);
}

void setup() {
  Serial.begin(115200);
  pinMode(DETECTION_LED_PIN, OUTPUT);
  pinMode(RELAY_PIN, OUTPUT);
  setRelay(false);
  digitalWrite(DETECTION_LED_PIN, LOW);

  if (!psramFound()) {
    Serial.println("WARNING: PSRAM not detected. Camera/inference may fail.");
  }

  if (!initCamera()) {
    Serial.println("Camera initialization failed. Check board profile and pin map.");
    while (true) delay(1000);
  }

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  unsigned long start = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - start < 20000) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("ESP32 IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("Wi-Fi not connected. Restart after checking credentials.");
  }

  server.on("/api/status", HTTP_GET, sendStatus);
  server.on("/api/control", HTTP_POST, handleControl);
  server.on("/api/control", HTTP_OPTIONS, handleOptions);
  server.on("/api/status", HTTP_OPTIONS, handleOptions);
  server.begin();
  Serial.println("HTTP API started on port 80");
}

void loop() {
  server.handleClient();

  if (WiFi.status() == WL_CONNECTED &&
      millis() - lastInferenceMs >= INFERENCE_INTERVAL_MS) {
    lastInferenceMs = millis();
    runPersonDetection();
  }
  delay(2);
}
