import { z } from 'zod';
import { INTERVIEW_PREP_CATEGORIES } from '../models/InterviewPrepItem.js';

const optionalDate = z.string().datetime().nullable().optional();
const optionalApplicationId = z.string().regex(/^[a-f\d]{24}$/i).nullable().optional();

export const createInterviewPrepSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.enum(INTERVIEW_PREP_CATEGORIES).default('other'),
  dueDate: optionalDate,
  applicationId: optionalApplicationId,
  notes: z.string().trim().max(2000).optional(),
}).strict();

export const updateInterviewPrepSchema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  category: z.enum(INTERVIEW_PREP_CATEGORIES).optional(),
  dueDate: optionalDate,
  applicationId: optionalApplicationId,
  notes: z.string().trim().max(2000).optional(),
  completed: z.boolean().optional(),
}).strict().refine((item) => Object.keys(item).length > 0, {
  message: 'Provide at least one field to update.',
});

export const interviewPrepQuerySchema = z.object({
  completed: z.enum(['true', 'false']).optional(),
  category: z.enum(INTERVIEW_PREP_CATEGORIES).optional(),
}).strict();
