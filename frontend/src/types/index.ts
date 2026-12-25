// Core domain types for EduSave v2.0
// These mirror the shape the ESP32-S3 AI camera + backend will eventually send.

export type DeviceState = "on" | "off" | "auto";
export type LiveStatus = "occupied" | "empty" | "offline";
export type Mode = "auto" | "manual";

export interface Classroom {
  id: string;
  name: string;
  block: string;
  floor: string;
  status: LiveStatus;
  studentCount: number;
  capacity: number;
  aiDetection: "active" | "calibrating" | "offline";
  aiConfidence: number; // percentage
  light: DeviceState;
  fan: DeviceState;
  temperature: number; // celsius
  humidity: number;
  energyUsageKwh: number;
  lastUpdated: string; // ISO timestamp
  cameraOnline: boolean;
}

export interface Zone {
  id: string;
  label: string;
  occupied: boolean;
  studentCount: number;
  light: DeviceState;
  fan: DeviceState;
}

export interface ActivityEvent {
  id: string;
  classroomName: string;
  message: string;
  type: "light" | "fan" | "ai" | "system" | "alert";
  timestamp: string;
  severity: "info" | "success" | "warning" | "danger";
}

export interface DeviceInfo {
  id: string;
  name: string;
  type: "camera" | "relay" | "sensor" | "controller";
  classroom: string;
  status: "online" | "offline" | "warning";
  firmware: string;
  lastPing: string;
  batteryOrPower: number;
}

export interface ChartPoint {
  label: string;
  value: number;
  [key: string]: string | number;
}

export interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  description: string;
  icon: "occupancy" | "light" | "fan" | "ai" | "alert";
}
