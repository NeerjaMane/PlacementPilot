import mongoose from 'mongoose';
import { Application, APPLICATION_STATUSES } from '../models/Application.js';
import { InterviewPrepItem } from '../models/InterviewPrepItem.js';
import { Opportunity } from '../models/Opportunity.js';

function populatedPrepItems(query) {
  return query.populate({
    path: 'applicationId',
    select: 'opportunityId status',
    populate: { path: 'opportunityId', select: 'company role' },
  }).lean();
}

export async function getStudentDashboard(userId) {
  const ownerId = new mongoose.Types.ObjectId(userId);
  const now = new Date();

  const [statusRows, recentApplications, prepTotal, prepCompleted, upcomingPrep, upcomingOpportunities] = await Promise.all([
    Application.aggregate([
      { $match: { userId: ownerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.find({ userId }).populate('opportunityId', 'company role location').sort({ updatedAt: -1 }).limit(5).lean(),
    InterviewPrepItem.countDocuments({ userId }),
    InterviewPrepItem.countDocuments({ userId, completedAt: { $ne: null } }),
    populatedPrepItems(InterviewPrepItem.find({ userId, completedAt: null, dueDate: { $ne: null } }).sort({ dueDate: 1 }).limit(5)),
    Opportunity.find({ published: true, applicationDeadline: { $gte: now } }).sort({ applicationDeadline: 1 }).limit(5).select('company role location employmentType applicationDeadline applyUrl').lean(),
  ]);

  const counts = Object.fromEntries(statusRows.map(({ _id, count }) => [_id, count]));
  const applicationsTotal = Object.values(counts).reduce((sum, count) => sum + count, 0);
  const prepRemaining = Math.max(0, prepTotal - prepCompleted);
  const prepCompletionRate = prepTotal ? Math.round((prepCompleted / prepTotal) * 100) : 0;

  return {
    applications: {
      total: applicationsTotal,
      active: ['saved', 'applied', 'assessment', 'interview'].reduce((sum, status) => sum + (counts[status] || 0), 0),
      interviews: counts.interview || 0,
      offers: counts.offer || 0,
      statuses: APPLICATION_STATUSES.map((status) => ({ status, count: counts[status] || 0 })),
      recent: recentApplications,
    },
    interviewPrep: {
      total: prepTotal,
      completed: prepCompleted,
      remaining: prepRemaining,
      completionRate: prepCompletionRate,
      upcoming: upcomingPrep,
    },
    upcomingOpportunities,
  };
}
