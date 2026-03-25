import { z } from 'zod';

export const updateProfileSchema = z.object({
  bio: z.string().max(160, 'Bio must be at most 160 characters').optional(),
  avatar_url: z.string().url('Invalid URL').optional().or(z.literal('')),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  location: z.string().max(100, 'Location must be at most 100 characters').optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
