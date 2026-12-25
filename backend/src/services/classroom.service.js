import { v4 as uuidv4 } from 'uuid';
import { db, FieldValue } from '../config/firebase.js';
import { COLLECTIONS } from '../utils/constants.js';
import { ApiError } from '../utils/apiResponse.js';

export const createClassroom = async (data) => {
  const classroomId = uuidv4();
  const classroomData = {
    classroomName: data.classroomName,
    totalFans: data.totalFans ?? 0,
    totalLights: data.totalLights ?? 0,
    totalZones: data.totalZones ?? 1,
    building: data.building || '',
    floor: data.floor ?? 0,
    status: data.status || 'active',
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await db.collection(COLLECTIONS.CLASSROOMS).doc(classroomId).set(classroomData);
  return { classroomId, ...classroomData };
};

export const getAllClassrooms = async () => {
  const snapshot = await db.collection(COLLECTIONS.CLASSROOMS).orderBy('createdAt', 'desc').get();
  return snapshot.docs.map((doc) => ({ classroomId: doc.id, ...doc.data() }));
};

export const getClassroomById = async (classroomId) => {
  const doc = await db.collection(COLLECTIONS.CLASSROOMS).doc(classroomId).get();
  if (!doc.exists) throw new ApiError(404, 'Classroom not found.');
  return { classroomId: doc.id, ...doc.data() };
};

export const updateClassroom = async (classroomId, updates) => {
  const ref = db.collection(COLLECTIONS.CLASSROOMS).doc(classroomId);
  const doc = await ref.get();
  if (!doc.exists) throw new ApiError(404, 'Classroom not found.');

  await ref.update({ ...updates, updatedAt: FieldValue.serverTimestamp() });
  const updatedDoc = await ref.get();
  return { classroomId: updatedDoc.id, ...updatedDoc.data() };
};

export const deleteClassroom = async (classroomId) => {
  const ref = db.collection(COLLECTIONS.CLASSROOMS).doc(classroomId);
  const doc = await ref.get();
  if (!doc.exists) throw new ApiError(404, 'Classroom not found.');
  await ref.delete();
  return { classroomId };
};
