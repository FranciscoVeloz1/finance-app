import { z } from 'zod';

export const apiErrorBodySchema = z.object({
  error: z.string(),
  message: z.string(),
});
