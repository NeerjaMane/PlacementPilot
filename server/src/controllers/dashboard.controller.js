import { getStudentDashboard } from '../services/dashboard.service.js';

export async function showDashboard(request, response, next) {
  try {
    const dashboard = await getStudentDashboard(request.user.id);
    return response.json(dashboard);
  } catch (error) {
    return next(error);
  }
}
