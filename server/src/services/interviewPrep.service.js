import { Application } from '../models/Application.js';
import { InterviewPrepItem } from '../models/InterviewPrepItem.js';

function populatedItems(query) {
  return query.populate({
    path: 'applicationId',
    select: 'opportunityId status',
    populate: { path: 'opportunityId', select: 'company role' },
  }).lean();
}

async function ensureApplicationBelongsToStudent(userId, applicationId) {
  if (!applicationId) return;
  const application = await Application.exists({ _id: applicationId, userId });
  if (!application) {
    const error = new Error('Choose an application from your own tracker.');
    error.status = 400;
    throw error;
  }
}

export async function listStudentPrepItems(userId, filters) {
  const query = { userId };
  if (filters.completed === 'true') query.completedAt = { $ne: null };
  if (filters.completed === 'false') query.completedAt = null;
  if (filters.category) query.category = filters.category;
  return populatedItems(InterviewPrepItem.find(query).sort({ dueDate: 1, createdAt: -1 }));
}

export async function createStudentPrepItem(userId, fields) {
  await ensureApplicationBelongsToStudent(userId, fields.applicationId);
  const item = await InterviewPrepItem.create({
    ...fields,
    userId,
    dueDate: fields.dueDate ? new Date(fields.dueDate) : null,
    completedAt: null,
  });
  return populatedItems(InterviewPrepItem.findById(item.id));
}

export async function updateStudentPrepItem(userId, itemId, fields) {
  const updates = { ...fields };
  if (Object.hasOwn(fields, 'applicationId')) {
    await ensureApplicationBelongsToStudent(userId, fields.applicationId);
    updates.applicationId = fields.applicationId || null;
  }
  if (Object.hasOwn(fields, 'dueDate')) updates.dueDate = fields.dueDate ? new Date(fields.dueDate) : null;
  if (Object.hasOwn(fields, 'completed')) {
    updates.completedAt = fields.completed ? new Date() : null;
    delete updates.completed;
  }

  return populatedItems(InterviewPrepItem.findOneAndUpdate(
    { _id: itemId, userId },
    { $set: updates },
    { new: true, runValidators: true },
  ));
}

export async function deleteStudentPrepItem(userId, itemId) {
  const result = await InterviewPrepItem.deleteOne({ _id: itemId, userId });
  return result.deletedCount === 1;
}
