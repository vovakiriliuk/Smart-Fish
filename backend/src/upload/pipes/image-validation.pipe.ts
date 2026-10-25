import {
  PipeTransform,
  Injectable,
  BadRequestException,
  PayloadTooLargeException,
} from '@nestjs/common';
import * as path from 'path';
import 'multer';
import {
  MAX_IMAGE_SIZE,
  MIN_IMAGES_COUNT,
  MAX_IMAGES_COUNT,
  ALLOWED_IMAGE_MIME_TYPES,
  ALLOWED_IMAGE_EXTENSIONS,
  MIME_TO_EXTENSIONS_MAP,
} from '../constants/upload.constants';
import { isAllowedMimeType, isAllowedExtension } from '../utils/upload.utils';
import { ValidationErrorDetail } from '../interfaces/validation-error-detail.interface';

@Injectable()
export class ImageValidationPipe implements PipeTransform<
  Express.Multer.File[],
  Express.Multer.File[]
> {
  transform(files: Express.Multer.File[]): Express.Multer.File[] {
    if (!files || !Array.isArray(files) || files.length === 0) {
      throw new BadRequestException({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Files validation error',
          details: [
            {
              field: 'images',
              message: 'The image array is mandatory and cannot be empty',
            },
          ],
        },
      });
    }

    if (files.length < MIN_IMAGES_COUNT || files.length > MAX_IMAGES_COUNT) {
      throw new BadRequestException({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Files validation error',
          details: [
            {
              field: 'images',
              message: `Allowed to upload between ${MIN_IMAGES_COUNT} and ${MAX_IMAGES_COUNT} images. Received: ${files.length}`,
            },
          ],
        },
      });
    }

    const details: ValidationErrorDetail[] = [];
    let hasSizeViolance = false;

    for (const [index, file] of files.entries()) {
      const field = `images[${index}]`;

      if (file.size > MAX_IMAGE_SIZE) {
        hasSizeViolance = true;
        const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
        details.push({
          field,
          message: `File "${file.originalname}" (${sizeMb} MB) exceeds the maximum allowed size of 10 MB`,
        });
      }

      const isMimeAllowed = isAllowedMimeType(file.mimetype);

      if (!isMimeAllowed) {
        details.push({
          field,
          message: `The MIME type "${file.mimetype}" for file "${file.originalname}" is not supported. Allowed types: ${ALLOWED_IMAGE_MIME_TYPES.join(', ')}`,
        });
      }

      const ext = path.extname(file.originalname);

      if (!ext) {
        details.push({
          field,
          message: `The file "${file.originalname}" does not have an extension`,
        });
      } else if (!isAllowedExtension(ext)) {
        details.push({
          field,
          message: `The extension "${ext}" for the file "${file.originalname}" is not supported. Allowed extensions: ${ALLOWED_IMAGE_EXTENSIONS.join(', ')}`,
        });
      } else if (isAllowedMimeType(file.mimetype)) {
        const allowedExtsForMime = MIME_TO_EXTENSIONS_MAP[file.mimetype];

        if (!allowedExtsForMime || !allowedExtsForMime.includes(ext)) {
          details.push({
            field,
            message: `Mismatch between extension "${ext}" and content type "${file.mimetype}" for file "${file.originalname}". Extension spoofing is not allowed`,
          });
        }
      }
    }

    if (details.length > 0) {
      const errorPayload = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Uploaded images validation error',
          details,
        },
      };

      const isOnlySizeVioletion =
        hasSizeViolance &&
        details.every((d) =>
          d.message.includes('exceeds the maximum allowed size'),
        );

      if (isOnlySizeVioletion) {
        throw new PayloadTooLargeException(errorPayload);
      }

      throw new BadRequestException(errorPayload);
    }

    return files;
  }
}
