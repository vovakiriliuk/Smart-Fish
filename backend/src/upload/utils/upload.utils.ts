import {
  AllowedImageMimeType,
  AllowedImageExtensions,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
} from '../constants/upload.constants';

export function isAllowedMimeType(mime: string): mime is AllowedImageMimeType {
  return ALLOWED_IMAGE_MIME_TYPES.some((allowed) => allowed === mime);
}

export function isAllowedExtension(ext: string): ext is AllowedImageExtensions {
  return ALLOWED_IMAGE_EXTENSIONS.some((allowed) => allowed === ext);
}
