export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
export const MIN_IMAGES_COUNT = 1;
export const MAX_IMAGES_COUNT = 5;

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const ALLOWED_IMAGE_EXTENSIONS = [
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
] as const;

export type AllowedImageExtensions = (typeof ALLOWED_IMAGE_EXTENSIONS)[number];

export const MIME_TO_EXTENSIONS_MAP: Record<
  AllowedImageMimeType,
  readonly AllowedImageExtensions[]
> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};
