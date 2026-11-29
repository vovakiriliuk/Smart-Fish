import {
  Controller,
  UploadedFiles,
  Post,
  UseGuards,
  UseInterceptors,
  Delete,
  Param,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UploadService } from './upload.service';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { ImageValidationPipe } from './pipes/image-validation.pipe';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import * as multer from 'multer';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface';
import { MAX_IMAGE_SIZE, MAX_IMAGES_COUNT } from './constants/upload.constants';
import { Throttle } from '@nestjs/throttler';

@UseGuards(AuthGuard('jwt'))
@Throttle({ default: { limit: 10, ttl: 60_000 } })
@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @UseInterceptors(
    AnyFilesInterceptor({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: MAX_IMAGE_SIZE,
        files: MAX_IMAGES_COUNT,
      },
    }),
  )
  @Post('images')
  async uploadImages(
    @UploadedFiles(new ImageValidationPipe()) files: Express.Multer.File[],
    @CurrentUser('sub') userId: string,
  ) {
    return this.uploadService.uploadImages(files, userId);
  }

  @Delete('*fileKey')
  async deleteFile(
    @Param('fileKey') rawFileKey: string | string[],
    @CurrentUser() user: JwtPayload,
  ) {
    const fileKey = Array.isArray(rawFileKey)
      ? rawFileKey.join('/')
      : rawFileKey;
    await this.uploadService.deleteFile(fileKey, user);
    return { message: 'File deleted successfully' };
  }
}
