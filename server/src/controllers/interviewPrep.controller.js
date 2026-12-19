import {
  createStudentPrepItem,
  deleteStudentPrepItem,
  listStudentPrepItems,
  updateStudentPrepItem,
} from '../services/interviewPrep.service.js';

export async function listPrepItems(request, response, next) {
  try {
    const items = await listStudentPrepItems(request.user.id, request.validatedQuery);
    return response.json({ items });
  } catch (error) {
    return next(error);
  }
}

export async function createPrepItem(request, response, next) {
  try {
    const item = await createStudentPrepItem(request.user.id, request.validatedBody);
    return response.status(201).json({ item });
  } catch (error) {
    return next(error);
  }
}

export async function updatePrepItem(request, response, next) {
  try {
    const item = await updateStudentPrepItem(request.user.id, request.params.itemId, request.validatedBody);
    if (!item) return response.status(404).json({ message: 'Preparation item was not found.' });
    return response.json({ item });
  } catch (error) {
    return next(error);
  }
}

export async function removePrepItem(request, response, next) {
  try {
    const deleted = await deleteStudentPrepItem(request.user.id, request.params.itemId);
    if (!deleted) return response.status(404).json({ message: 'Preparation item was not found.' });
    return response.status(204).end();
  } catch (error) {
    return next(error);
  }
}
