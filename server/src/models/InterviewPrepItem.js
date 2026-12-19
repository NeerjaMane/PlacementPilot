import mongoose from 'mongoose';

export const INTERVIEW_PREP_CATEGORIES = [
  'company_research',
  'technical_practice',
  'behavioral_practice',
  'mock_interview',
  'resume_review',
  'other',
];

const interviewPrepItemSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', default: null },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, enum: INTERVIEW_PREP_CATEGORIES, default: 'other', required: true },
  dueDate: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  notes: { type: String, trim: true, maxlength: 2000, default: '' },
}, { timestamps: true });

interviewPrepItemSchema.index({ userId: 1, dueDate: 1 });
interviewPrepItemSchema.index({ userId: 1, completedAt: 1 });

export const InterviewPrepItem = mongoose.model('InterviewPrepItem', interviewPrepItemSchema);
