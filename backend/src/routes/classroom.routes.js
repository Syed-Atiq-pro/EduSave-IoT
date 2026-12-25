import { Router } from 'express';
import {
  createClassroomHandler,
  listClassroomsHandler,
  getClassroomHandler,
  updateClassroomHandler,
  deleteClassroomHandler,
} from '../controllers/classroom.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import {
  createClassroomRules,
  updateClassroomRules,
  idParamRule,
  validate,
} from '../utils/validators.js';

const router = Router();

// All classroom routes require a logged-in user.
router.use(protect);

router.post('/', createClassroomRules, validate, createClassroomHandler);
router.get('/', listClassroomsHandler);
router.get('/:id', idParamRule, validate, getClassroomHandler);
router.put('/:id', updateClassroomRules, validate, updateClassroomHandler);
router.delete('/:id', idParamRule, validate, deleteClassroomHandler);

export default router;
