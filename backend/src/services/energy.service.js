import { v4 as uuidv4 } from 'uuid';
import { db, FieldValue } from '../config/firebase.js';
import { COLLECTIONS, ELECTRICITY_RATE_PER_UNIT } from '../utils/constants.js';
import { ApiError } from '../utils/apiResponse.js';

// --- Date helpers (kept dependency-free on purpose) ---
const startOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const daysAgo = (n) => {
  const d = startOfDay(new Date());
  d.setDate(d.getDate() - n);
  return d;
};

const startOfMonth = () => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
};

/**
 * Saves one energy reading for a classroom.
 * unitsConsumed is expected in kWh for that reading/interval.
 */
export const saveEnergyLog = async ({ classroomId, unitsConsumed, lightsOn, fansOn, occupancy }) => {
  if (!classroomId) throw new ApiError(400, 'classroomId is required.');

  const logId = uuidv4();
  const logData = {
    classroomId,
    unitsConsumed: Number(unitsConsumed) || 0,
    lightsOn: lightsOn ?? 0,
    fansOn: fansOn ?? 0,
    occupancy: occupancy ?? 0,
    moneySaved: 0, // computed later relative to a baseline if needed
    recordedAt: FieldValue.serverTimestamp(),
  };

  await db.collection(COLLECTIONS.ENERGY_LOGS).doc(logId).set(logData);
  return { logId, ...logData };
};

const sumUnitsInRange = async (classroomId, fromDate) => {
  let query = db.collection(COLLECTIONS.ENERGY_LOGS).where('recordedAt', '>=', fromDate);

  if (classroomId) {
    query = query.where('classroomId', '==', classroomId);
  }

  const snapshot = await query.get();
  let totalUnits = 0;
  const logs = [];

  snapshot.forEach((doc) => {
    const data = doc.data();
    totalUnits += Number(data.unitsConsumed) || 0;
    logs.push({ logId: doc.id, ...data });
  });

  return { totalUnits, logs, count: logs.length };
};

export const getTodayEnergy = async (classroomId) => {
  const { totalUnits, count } = await sumUnitsInRange(classroomId, startOfDay(new Date()));
  return {
    totalUnitsConsumed: Number(totalUnits.toFixed(2)),
    estimatedMoneySpent: Number((totalUnits * ELECTRICITY_RATE_PER_UNIT).toFixed(2)),
    readingsCount: count,
  };
};

export const getWeeklyReport = async (classroomId) => {
  const { totalUnits, logs } = await sumUnitsInRange(classroomId, daysAgo(6));

  // Group into 7 daily buckets for a simple bar-chart-ready response.
  const buckets = {};
  for (let i = 6; i >= 0; i -= 1) {
    const key = daysAgo(i).toISOString().split('T')[0];
    buckets[key] = 0;
  }

  logs.forEach((log) => {
    if (!log.recordedAt?.toDate) return;
    const key = log.recordedAt.toDate().toISOString().split('T')[0];
    if (key in buckets) buckets[key] += Number(log.unitsConsumed) || 0;
  });

  return {
    totalUnitsConsumed: Number(totalUnits.toFixed(2)),
    estimatedMoneySpent: Number((totalUnits * ELECTRICITY_RATE_PER_UNIT).toFixed(2)),
    dailyBreakdown: Object.entries(buckets).map(([date, units]) => ({
      date,
      units: Number(units.toFixed(2)),
    })),
  };
};

export const getMonthlyReport = async (classroomId) => {
  const { totalUnits, count } = await sumUnitsInRange(classroomId, startOfMonth());
  return {
    totalUnitsConsumed: Number(totalUnits.toFixed(2)),
    estimatedMoneySpent: Number((totalUnits * ELECTRICITY_RATE_PER_UNIT).toFixed(2)),
    readingsCount: count,
    monthStart: startOfMonth().toISOString(),
  };
};

export const getTotalUnitsConsumed = async (classroomId) => {
  // All-time total: fromDate far in the past.
  const epoch = new Date(0);
  const { totalUnits } = await sumUnitsInRange(classroomId, epoch);
  return { totalUnitsConsumed: Number(totalUnits.toFixed(2)) };
};

/**
 * Estimated money saved compares actual consumption against a naive
 * "always-on" baseline (lights+fans on 100% of the time the room was
 * occupied). This is a placeholder formula for Phase 2 — replace with
 * a real baseline once historical pre-EduSave data is available.
 */
export const getEstimatedMoneySaved = async (classroomId, baselineMultiplier = 1.4) => {
  const { totalUnits } = await sumUnitsInRange(classroomId, daysAgo(29));
  const baselineUnits = totalUnits * baselineMultiplier;
  const unitsSaved = Math.max(baselineUnits - totalUnits, 0);

  return {
    periodDays: 30,
    actualUnitsConsumed: Number(totalUnits.toFixed(2)),
    estimatedBaselineUnits: Number(baselineUnits.toFixed(2)),
    unitsSaved: Number(unitsSaved.toFixed(2)),
    moneySaved: Number((unitsSaved * ELECTRICITY_RATE_PER_UNIT).toFixed(2)),
  };
};

export const saveOccupancyLog = async ({ classroomId, studentCount, zone }) => {
  if (!classroomId) throw new ApiError(400, 'classroomId is required.');

  const logId = uuidv4();
  const logData = {
    classroomId,
    studentCount: Number(studentCount) || 0,
    zone: zone || 'default',
    recordedAt: FieldValue.serverTimestamp(),
  };

  await db.collection(COLLECTIONS.OCCUPANCY_LOGS).doc(logId).set(logData);
  return { logId, ...logData };
};
