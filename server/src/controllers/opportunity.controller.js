import { getOpportunity, listOpportunities } from '../services/opportunity.service.js';

export async function browseOpportunities(request, response, next) {
  try {
    const result = await listOpportunities(request.validatedQuery);
    return response.json(result);
  } catch (error) {
    return next(error);
  }
}

export async function showOpportunity(request, response, next) {
  try {
    const opportunity = await getOpportunity(request.params.opportunityId);
    if (!opportunity) return response.status(404).json({ message: 'Opportunity was not found.' });
    return response.json({ opportunity });
  } catch (error) {
    return next(error);
  }
}
