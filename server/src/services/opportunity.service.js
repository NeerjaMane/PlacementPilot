import { Opportunity } from '../models/Opportunity.js';

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listOpportunities(filters) {
  const query = { published: true, applicationDeadline: { $gte: new Date() } };
  if (filters.search) {
    const search = new RegExp(escapeRegExp(filters.search), 'i');
    query.$or = [{ company: search }, { role: search }, { description: search }];
  }
  if (filters.location) query.location = new RegExp(escapeRegExp(filters.location), 'i');
  if (filters.employmentType) query.employmentType = filters.employmentType;

  const skip = (filters.page - 1) * filters.limit;
  const [opportunities, total] = await Promise.all([
    Opportunity.find(query).sort({ applicationDeadline: 1, company: 1 }).skip(skip).limit(filters.limit).lean(),
    Opportunity.countDocuments(query),
  ]);

  return { opportunities, pagination: { page: filters.page, limit: filters.limit, total, pages: Math.ceil(total / filters.limit) } };
}

export async function getOpportunity(opportunityId) {
  return Opportunity.findOne({ _id: opportunityId, published: true, applicationDeadline: { $gte: new Date() } }).lean();
}
