// EduSave v2.0 — API client
// Talks to the Express/Firebase backend we built (edusave-v2-backend).
// Base URL is read from Vite env (VITE_API_URL); falls back to localhost for dev.

import { classrooms as mockClassrooms, dailySavingsData } from "@/data/mockData";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const ACCESS_TOKEN_KEY = "edusave_access_token";
const REFRESH_TOKEN_KEY = "edusave_refresh_token";
const USER_KEY = "edusave_user";
const DEMO_MODE_KEY = "edusave_demo_mode";

export function isDemoMode() {
  return localStorage.getItem(DEMO_MODE_KEY) === "true";
}

export function enableDemoSession() {
  const demoUser: ApiUser = {
    id: "demo-user",
    name: "Demo Viewer",
    email: "demo@edusave.local",
    role: "viewer",
  };
  localStorage.setItem(DEMO_MODE_KEY, "true");
  localStorage.setItem(ACCESS_TOKEN_KEY, "demo-preview-token");
  localStorage.setItem(USER_KEY, JSON.stringify(demoUser));
  return demoUser;
}

const demoExtraRooms: BackendClassroom[] = mockClassrooms.map((c) => ({
  classroomId: c.id,
  classroomName: c.name,
  totalFans: 4,
  totalLights: 6,
  totalZones: Math.max(1, Math.round(c.capacity / 30)),
  building: c.block,
  floor: Number.parseInt(c.floor, 10) || 1,
  status: c.status === "offline" ? "inactive" : "active",
}));

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface BackendClassroom {
  classroomId: string;
  classroomName: string;
  totalFans: number;
  totalLights: number;
  totalZones: number;
  building: string;
  floor: number;
  status: string;
}

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// ---- token storage helpers ----

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getStoredUser(): ApiUser | null {
  const raw = localStorage.getItem(USER_KEY);
  return raw ? (JSON.parse(raw) as ApiUser) : null;
}

function storeSession(user: ApiUser, accessToken: string, refreshToken?: string) {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(DEMO_MODE_KEY);
}

// ---- core request wrapper ----

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok || body.success === false) {
    throw new ApiError(body.message || `Request failed (${res.status})`, res.status);
  }

  return body.data as T;
}

// ---- auth ----

export async function apiLogin(email: string, password: string) {
  const data = await request<{ user: ApiUser; accessToken: string; refreshToken: string }>(
    "/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }) }
  );
  storeSession(data.user, data.accessToken, data.refreshToken);
  return data.user;
}

export async function apiRegister(name: string, email: string, password: string) {
  const data = await request<{ user: ApiUser; accessToken: string; refreshToken: string }>(
    "/auth/register",
    { method: "POST", body: JSON.stringify({ name, email, password }) }
  );
  storeSession(data.user, data.accessToken, data.refreshToken);
  return data.user;
}

export async function apiGetProfile() {
  const data = await request<{ user: ApiUser }>("/auth/profile");
  return data.user;
}

export function apiLogout() {
  clearSession();
}

// ---- classrooms ----

export async function apiGetClassrooms() {
  if (isDemoMode()) return [...demoExtraRooms];
  const data = await request<{ count: number; classrooms: BackendClassroom[] }>(
    "/classrooms"
  );
  return data.classrooms;
}

export async function apiCreateClassroom(payload: {
  classroomName: string;
  totalFans: number;
  totalLights: number;
  totalZones: number;
  building: string;
  floor: number;
  status: string;
}) {
  if (isDemoMode()) {
    const created: BackendClassroom = {
      classroomId: `demo-${Date.now()}`,
      ...payload,
    };
    demoExtraRooms.push(created);
    return created;
  }
  const data = await request<{ classroom: BackendClassroom }>("/classrooms", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return data.classroom;
}

export interface EnergySummary {
  totalUnitsConsumed: number;
  estimatedMoneySpent: number;
  readingsCount: number;
}

export interface WeeklyReport {
  totalUnitsConsumed: number;
  estimatedMoneySpent: number;
  dailyBreakdown: { date: string; units: number }[];
}

export interface SavingsSummary {
  periodDays: number;
  actualUnitsConsumed: number;
  estimatedBaselineUnits: number;
  unitsSaved: number;
  moneySaved: number;
}

export async function apiGetTodayEnergy(classroomId?: string) {
  if (isDemoMode()) {
    return { totalUnitsConsumed: 32.6, estimatedMoneySpent: 261, readingsCount: 24 };
  }
  const qs = classroomId ? `?classroomId=${classroomId}` : "";
  return request<EnergySummary>(`/energy/today${qs}`);
}

export async function apiGetWeeklyReport(classroomId?: string) {
  if (isDemoMode()) {
    const now = Date.now();
    return {
      totalUnitsConsumed: 184,
      estimatedMoneySpent: 1472,
      dailyBreakdown: dailySavingsData.map((d, i) => ({
        date: new Date(now - (6 - i) * 86400000).toISOString(),
        units: Number(d.value),
      })),
    };
  }
  const qs = classroomId ? `?classroomId=${classroomId}` : "";
  return request<WeeklyReport>(`/energy/weekly${qs}`);
}

export async function apiGetSavings(classroomId?: string) {
  if (isDemoMode()) {
    return {
      periodDays: 30,
      actualUnitsConsumed: 560,
      estimatedBaselineUnits: 1046,
      unitsSaved: 486,
      moneySaved: 3888,
    };
  }
  const qs = classroomId ? `?classroomId=${classroomId}` : "";
  return request<SavingsSummary>(`/energy/savings${qs}`);
}

export { ApiError };
