import { z } from 'zod';

export const opportunityQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  location: z.string().trim().max(100).optional(),
  employmentType: z.enum(['Full-time', 'Internship', 'Contract']).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
}).strict();
