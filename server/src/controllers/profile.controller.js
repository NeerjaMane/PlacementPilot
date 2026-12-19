import { getStudentProfile, updateStudentProfile } from '../services/profile.service.js';

export async function getProfile(request, response, next) {
  try {
    const profile = await getStudentProfile(request.user.id);
    if (!profile) return response.status(404).json({ message: 'Student profile was not found.' });
    return response.json({ profile });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(request, response, next) {
  try {
    const profile = await updateStudentProfile(request.user.id, request.validatedBody);
    if (!profile) return response.status(404).json({ message: 'Student profile was not found.' });
    return response.json({ profile });
  } catch (error) {
    return next(error);
  }
}
