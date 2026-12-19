import { z } from 'zod';

export const updateProfileSchema = z.object({
  college: z.string().trim().max(120).optional(),
  degree: z.string().trim().max(80).optional(),
  branch: z.string().trim().max(80).optional(),
  graduationYear: z.number().int().min(2000).max(2100).nullable().optional(),
  cgpa: z.number().min(0).max(10).nullable().optional(),
  backlogCount: z.number().int().min(0).max(100).optional(),
  skills: z.array(z.string().trim().min(1).max(50)).max(50).optional(),
  phone: z.string().trim().max(30).optional(),
}).strict().refine((profile) => Object.keys(profile).length > 0, {
  message: 'Provide at least one profile field to update.',
});
