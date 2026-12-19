import mongoose from 'mongoose';

export const APPLICATION_STATUSES = ['saved', 'applied', 'assessment', 'interview', 'offer', 'rejected', 'withdrawn'];

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  opportunityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  status: { type: String, enum: APPLICATION_STATUSES, default: 'saved', required: true },
  appliedAt: { type: Date, default: null },
  notes: { type: String, trim: true, maxlength: 2000, default: '' },
}, { timestamps: true });

applicationSchema.index({ userId: 1, opportunityId: 1 }, { unique: true });
applicationSchema.index({ userId: 1, status: 1, updatedAt: -1 });

export const Application = mongoose.model('Application', applicationSchema);
