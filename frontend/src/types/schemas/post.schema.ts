import { z } from 'zod';

export const createPostSchema = z.object({
  title: z.string().min(3, "Заголовок має містити щонайменше 3 символи").max(100, "Заголовок не повинен перевищувати 100 символів"),
  content: z.string().max(2000, "Текст не може перевищувати 2000 символів").optional(),
  images: z.array(z.string()).max(5, "Максимум 5 зображень"),
  fishType: z.string().optional(),
  weight: z.number().min(0, "Вага не може бути від'ємною").nullable().optional(),
  length: z.number().min(0, "Довжина не може бути від'ємною").nullable().optional(),
  method: z.string().optional(),
  bait: z.string().optional(),
  locationName: z.string().optional(),
  isLocationHidden: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;