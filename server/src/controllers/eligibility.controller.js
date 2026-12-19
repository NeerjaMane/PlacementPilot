import { evaluateStudentEligibility } from '../services/eligibility.service.js';

export async function checkEligibility(request, response, next) {
  try {
    const result = await evaluateStudentEligibility(request.user.id, request.params.opportunityId);
    return response.json(result);
  } catch (error) {
    return next(error);
  }
}
