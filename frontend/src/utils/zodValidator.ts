import { z } from 'zod';

export const validateZod = (schema: z.ZodTypeAny, value: string) => {
  const result = schema.safeParse(value);
  if (!result.success) return new Error(result.error.issues[0].message);
  return true;
};
