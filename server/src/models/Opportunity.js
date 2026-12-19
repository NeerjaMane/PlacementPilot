import mongoose from 'mongoose';

const eligibilitySchema = new mongoose.Schema({
  minCgpa: { type: Number, min: 0, max: 10, default: null },
  maxBacklogs: { type: Number, min: 0, max: 100, default: null },
  allowedBranches: { type: [String], default: [] },
  graduationYears: { type: [Number], default: [] },
  requiredSkills: { type: [String], default: [] },
}, { _id: false });

const opportunitySchema = new mongoose.Schema({
  company: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 5000 },
  location: { type: String, trim: true, maxlength: 120, default: 'Multiple locations' },
  employmentType: { type: String, enum: ['Full-time', 'Internship', 'Contract'], required: true },
  applicationDeadline: { type: Date, required: true },
  applyUrl: {
    type: String,
    trim: true,
    maxlength: 500,
    default: '',
    validate: { validator: (value) => !value || /^https?:\/\//i.test(value), message: 'Application links must use HTTP or HTTPS.' },
  },
  eligibility: { type: eligibilitySchema, default: () => ({}) },
  published: { type: Boolean, default: true, index: true },
}, { timestamps: true });

opportunitySchema.index({ published: 1, applicationDeadline: 1 });
opportunitySchema.index({ company: 1, role: 1 });

export const Opportunity = mongoose.model('Opportunity', opportunitySchema);
