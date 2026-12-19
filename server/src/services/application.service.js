import { Application } from '../models/Application.js';
import { Opportunity } from '../models/Opportunity.js';

function populatedApplications(query) {
  return query.populate('opportunityId', 'company role location employmentType applicationDeadline applyUrl').lean();
}

export async function listStudentApplications(userId, status) {
  const query = { userId };
  if (status) query.status = status;
  return populatedApplications(Application.find(query).sort({ updatedAt: -1 }));
}

export async function createStudentApplication(userId, { opportunityId, status }) {
  const opportunity = await Opportunity.findOne({ _id: opportunityId, published: true, applicationDeadline: { $gte: new Date() } }).select('_id');
  if (!opportunity) {
    const error = new Error('This opportunity is no longer available.');
    error.status = 404;
    throw error;
  }

  let application;
  try {
    application = await Application.create({
      userId,
      opportunityId,
      status,
      appliedAt: status === 'saved' ? null : new Date(),
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicateError = new Error('This opportunity is already in your tracker.');
      duplicateError.status = 409;
      throw duplicateError;
    }
    throw error;
  }
  return populatedApplications(Application.findById(application.id));
}

export async function updateStudentApplication(userId, applicationId, updates) {
  const set = { ...updates };
  if (updates.status) {
    const existing = await Application.findOne({ _id: applicationId, userId }).select('appliedAt');
    if (!existing) return null;
    if (updates.status === 'saved') set.appliedAt = null;
    else if (!existing.appliedAt) set.appliedAt = new Date();
  }

  return populatedApplications(Application.findOneAndUpdate(
    { _id: applicationId, userId },
    { $set: set },
    { new: true, runValidators: true },
  ));
}
