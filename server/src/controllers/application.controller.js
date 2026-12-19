import {
  createStudentApplication,
  listStudentApplications,
  updateStudentApplication,
} from '../services/application.service.js';

export async function listApplications(request, response, next) {
  try {
    const applications = await listStudentApplications(request.user.id, request.validatedQuery.status);
    return response.json({ applications });
  } catch (error) {
    return next(error);
  }
}

export async function createApplication(request, response, next) {
  try {
    const application = await createStudentApplication(request.user.id, request.validatedBody);
    return response.status(201).json({ application });
  } catch (error) {
    return next(error);
  }
}

export async function updateApplication(request, response, next) {
  try {
    const application = await updateStudentApplication(request.user.id, request.params.applicationId, request.validatedBody);
    if (!application) return response.status(404).json({ message: 'Application was not found.' });
    return response.json({ application });
  } catch (error) {
    return next(error);
  }
}
