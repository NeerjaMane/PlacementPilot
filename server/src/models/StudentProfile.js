import mongoose from 'mongoose';

const studentProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  college: { type: String, trim: true, maxlength: 120, default: '' },
  degree: { type: String, trim: true, maxlength: 80, default: '' },
  branch: { type: String, trim: true, maxlength: 80, default: '' },
  graduationYear: { type: Number, min: 2000, max: 2100, default: null },
  cgpa: { type: Number, min: 0, max: 10, default: null },
  backlogCount: { type: Number, min: 0, max: 100, default: 0 },
  skills: { type: [String], default: [] },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
}, { timestamps: true });

export const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);
