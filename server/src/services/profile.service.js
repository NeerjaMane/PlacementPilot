import { StudentProfile } from '../models/StudentProfile.js';

export async function getStudentProfile(userId) {
  return StudentProfile.findOne({ userId }).lean();
}

export async function updateStudentProfile(userId, updates) {
  return StudentProfile.findOneAndUpdate(
    { userId },
    { $set: updates },
    { new: true, runValidators: true },
  ).lean();
}
