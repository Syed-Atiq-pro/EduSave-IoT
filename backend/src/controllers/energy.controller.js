import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';
import { emitEnergyUpdate, emitOccupancyUpdate } from '../config/socket.js';
import {
  saveEnergyLog,
  getTodayEnergy,
  getWeeklyReport,
  getMonthlyReport,
  getTotalUnitsConsumed,
  getEstimatedMoneySaved,
  saveOccupancyLog,
} from '../services/energy.service.js';

// POST /api/energy
export const saveEnergyHandler = asyncHandler(async (req, res) => {
  const log = await saveEnergyLog(req.body);

  // Broadcast to any connected dashboards in real time.
  emitEnergyUpdate(log.classroomId, log);

  logger.info(`Energy log saved for classroom ${log.classroomId}: ${log.unitsConsumed} units`);
  return sendSuccess(res, 201, 'Energy log saved.', { log });
});

// POST /api/energy/occupancy
export const saveOccupancyHandler = asyncHandler(async (req, res) => {
  const log = await saveOccupancyLog(req.body);

  emitOccupancyUpdate(log.classroomId, log);

  logger.info(`Occupancy log saved for classroom ${log.classroomId}: ${log.studentCount} students`);
  return sendSuccess(res, 201, 'Occupancy log saved.', { log });
});

// GET /api/energy/today?classroomId=xxx
export const getTodayEnergyHandler = asyncHandler(async (req, res) => {
  const data = await getTodayEnergy(req.query.classroomId);
  return sendSuccess(res, 200, "Today's energy summary fetched.", data);
});

// GET /api/energy/weekly?classroomId=xxx
export const getWeeklyReportHandler = asyncHandler(async (req, res) => {
  const data = await getWeeklyReport(req.query.classroomId);
  return sendSuccess(res, 200, 'Weekly energy report fetched.', data);
});

// GET /api/energy/monthly?classroomId=xxx
export const getMonthlyReportHandler = asyncHandler(async (req, res) => {
  const data = await getMonthlyReport(req.query.classroomId);
  return sendSuccess(res, 200, 'Monthly energy report fetched.', data);
});

// GET /api/energy/total?classroomId=xxx
export const getTotalUnitsHandler = asyncHandler(async (req, res) => {
  const data = await getTotalUnitsConsumed(req.query.classroomId);
  return sendSuccess(res, 200, 'Total units consumed fetched.', data);
});

// GET /api/energy/savings?classroomId=xxx
export const getMoneySavedHandler = asyncHandler(async (req, res) => {
  const data = await getEstimatedMoneySaved(req.query.classroomId);
  return sendSuccess(res, 200, 'Estimated money saved fetched.', data);
});
