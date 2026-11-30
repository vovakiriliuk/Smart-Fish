import { z } from 'zod'
import { MAX_LOCATION_NAME_LENGTH } from '../../constants/map.constants'

export const createPostSchema = z.object({
  title: z
    .string()
    .min(3, 'Заголовок має містити щонайменше 3 символи')
    .max(100, 'Заголовок не повинен перевищувати 100 символів'),
  content: z.string().max(2000, 'Текст не може перевищувати 2000 символів').optional(),
  images: z.array(z.string()).max(5, 'Максимум 5 зображень'),
  fishType: z.string().optional(),
  weight: z.number().min(0, "Вага не може бути від'ємною").nullable().optional(),
  length: z.number().min(0, "Довжина не може бути від'ємною").nullable().optional(),
  method: z.string().optional(),
  bait: z.string().optional(),
  locationName: z
    .string()
    .max(
      MAX_LOCATION_NAME_LENGTH,
      `Назва локації не може перевищувати ${MAX_LOCATION_NAME_LENGTH} символів`
    )
    .optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  isLocationHidden: z.boolean().default(false),
  tags: z.array(z.string()).max(10, 'Максимум 10 тегів').default([]),
})

export type CreatePostInput = z.infer<typeof createPostSchema>

export const editPostSchema = z.object({
  text: z.string().max(2000, 'Текст не може перевищувати 2000 символів'),
  species: z.string().max(100, 'Вид риби занадто довгий'),
  weight: z.number().nonnegative('Вага не може бути від’ємною').optional(),
  length: z.number().nonnegative('Довжина не може бути від’ємною').optional(),
  locationName: z
    .string()
    .max(
      MAX_LOCATION_NAME_LENGTH,
      `Назва локації не може перевищувати ${MAX_LOCATION_NAME_LENGTH} символів`
    )
    .optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  isLocationHidden: z.boolean().default(false),
  tags: z.array(z.string()).max(10, 'Максимум 10 тегів'),
})

export type EditPostInput = z.infer<typeof editPostSchema>
