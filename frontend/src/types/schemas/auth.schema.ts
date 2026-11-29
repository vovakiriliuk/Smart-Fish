import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Невалідний email'),
  password: z.string().min(8, 'Мінімум 8 символів'),
})

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, 'Мінімум 3 символи')
    .max(30)
    .regex(/^[a-z0-9_]+$/, 'Тільки малі літери, цифри та _'),
  displayName: z.string().min(2, 'Мінімум 2 символи').max(50),
  email: z.string().email('Невалідний email'),
  password: z
    .string()
    .min(8, 'Мінімум 8 символів')
    .regex(/[A-Z]/, 'Мінімум 1 велика літера')
    .regex(/[0-9]/, 'Мінімум 1 цифра'),
})
