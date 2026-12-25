import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import logger from '../utils/logger.js';
import {
  createClassroom,
  getAllClassrooms,
  getClassroomById,
  updateClassroom,
  deleteClassroom,
} from '../services/classroom.service.js';

// POST /api/classrooms
export const createClassroomHandler = asyncHandler(async (req, res) => {
  const classroom = await createClassroom(req.body);
  logger.info(`Classroom created: ${classroom.classroomId}`);
  return sendSuccess(res, 201, 'Classroom created successfully.', { classroom });
});

// GET /api/classrooms
export const listClassroomsHandler = asyncHandler(async (req, res) => {
  const classrooms = await getAllClassrooms();
  return sendSuccess(res, 200, 'Classrooms fetched.', { count: classrooms.length, classrooms });
});

// GET /api/classrooms/:id
export const getClassroomHandler = asyncHandler(async (req, res) => {
  const classroom = await getClassroomById(req.params.id);
  return sendSuccess(res, 200, 'Classroom fetched.', { classroom });
});

// PUT /api/classrooms/:id
export const updateClassroomHandler = asyncHandler(async (req, res) => {
  const classroom = await updateClassroom(req.params.id, req.body);
  logger.info(`Classroom updated: ${classroom.classroomId}`);
  return sendSuccess(res, 200, 'Classroom updated successfully.', { classroom });
});

// DELETE /api/classrooms/:id
export const deleteClassroomHandler = asyncHandler(async (req, res) => {
  await deleteClassroom(req.params.id);
  logger.info(`Classroom deleted: ${req.params.id}`);
  return sendSuccess(res, 200, 'Classroom deleted successfully.', null);
});
