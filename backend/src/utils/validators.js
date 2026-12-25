// All express-validator rule chains live here so routes files stay
// short and every validation rule is defined in exactly one place.

import { body, param, validationResult } from 'express-validator';
import { sendError } from './apiResponse.js';

// Run this after any rule chain below to actually reject bad requests.
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(
      res,
      422,
      'Validation failed.',
      errors.array().map((e) => ({ field: e.path, message: e.msg }))
    );
  }
  next();
};

// --- Auth ---
export const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').isEmail().withMessage('A valid email is required.').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
  body('role').optional().isIn(['admin', 'teacher', 'viewer']).withMessage('Invalid role.'),
];

export const loginRules = [
  body('email').isEmail().withMessage('A valid email is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

export const refreshRules = [
  body('refreshToken').notEmpty().withMessage('refreshToken is required.'),
];

// --- Classroom ---
export const createClassroomRules = [
  body('classroomName').trim().notEmpty().withMessage('classroomName is required.'),
  body('totalFans').optional().isInt({ min: 0 }).withMessage('totalFans must be a non-negative integer.'),
  body('totalLights').optional().isInt({ min: 0 }).withMessage('totalLights must be a non-negative integer.'),
  body('totalZones').optional().isInt({ min: 1 }).withMessage('totalZones must be at least 1.'),
  body('floor').optional().isInt().withMessage('floor must be an integer.'),
  body('status').optional().isIn(['active', 'inactive', 'maintenance']).withMessage('Invalid status.'),
];

export const updateClassroomRules = [
  param('id').notEmpty().withMessage('Classroom id is required.'),
  body('totalFans').optional().isInt({ min: 0 }),
  body('totalLights').optional().isInt({ min: 0 }),
  body('totalZones').optional().isInt({ min: 1 }),
  body('status').optional().isIn(['active', 'inactive', 'maintenance']),
];

export const idParamRule = [param('id').notEmpty().withMessage('id param is required.')];

// --- Energy ---
export const saveEnergyRules = [
  body('classroomId').notEmpty().withMessage('classroomId is required.'),
  body('unitsConsumed').isFloat({ min: 0 }).withMessage('unitsConsumed must be a non-negative number.'),
  body('lightsOn').optional().isInt({ min: 0 }),
  body('fansOn').optional().isInt({ min: 0 }),
  body('occupancy').optional().isInt({ min: 0 }),
];

export const saveOccupancyRules = [
  body('classroomId').notEmpty().withMessage('classroomId is required.'),
  body('studentCount').isInt({ min: 0 }).withMessage('studentCount must be a non-negative integer.'),
];
