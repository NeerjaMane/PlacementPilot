import { z } from 'zod';
import { APPLICATION_STATUSES } from '../models/Application.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'A valid record ID is required.');

export const createApplicationSchema = z.object({
  opportunityId: objectId,
  status: z.enum(['saved', 'applied']).default('saved'),
}).strict();

export const updateApplicationSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  notes: z.string().trim().max(2000).optional(),
}).strict().refine((application) => Object.keys(application).length > 0, {
  message: 'Provide a status or notes update.',
});

export const applicationQuerySchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
}).strict();

