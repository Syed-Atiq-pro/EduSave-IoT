import { Router } from 'express';
import {
  saveEnergyHandler,
  saveOccupancyHandler,
  getTodayEnergyHandler,
  getWeeklyReportHandler,
  getMonthlyReportHandler,
  getTotalUnitsHandler,
  getMoneySavedHandler,
} from '../controllers/energy.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { saveEnergyRules, saveOccupancyRules, validate } from '../utils/validators.js';

const router = Router();

// All energy routes require a logged-in user or device token.
router.use(protect);

router.post('/', saveEnergyRules, validate, saveEnergyHandler);
router.post('/occupancy', saveOccupancyRules, validate, saveOccupancyHandler);
router.get('/today', getTodayEnergyHandler);
router.get('/weekly', getWeeklyReportHandler);
router.get('/monthly', getMonthlyReportHandler);
router.get('/total', getTotalUnitsHandler);
router.get('/savings', getMoneySavedHandler);

export default router;
