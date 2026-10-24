import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  Inject,
} from '@nestjs/common';
import * as crypto from 'crypto';
import * as path from 'path';
import 'multer';
import { STORAGE_DRIVER_TOKEN } from './interfaces/storage-driver.interface';
import type { StorageDriver } from './interfaces/storage-driver.interface';
import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';
import { UploadedFileResult } from './interfaces/uploaded-file-result.interface';
import { UsersService } from 'src/users/users.service';
import { UserRole } from 'src/users/schemas/user.schema';

@Injectable()
export class UploadService {
  constructor(
    @Inject(STORAGE_DRIVER_TOKEN)
    private readonly storageDriver: StorageDriver,
    private readonly usersService: UsersService,
  ) {}

  async uploadImages(
    files: Express.Multer.File[],
    userId: string,
  ): Promise<UploadedFileResult[]> {
    const uploadedKeys: string[] = [];
    try {
      const uploadTask = files.map(async (file) => {
        const rawExt = path.extname(file.originalname).toLowerCase();
        let ext = rawExt.replace(/^\./, '');

        if (ext === 'jpeg') {
          ext = 'jpg';
        }

        const uuid = crypto.randomUUID();
        const key = `images/${userId}/${uuid}.${ext}`;
        const url = await this.storageDriver.uploadFile(file, key);

        return { key, url };
      });

      return Promise.all(uploadTask);
    } catch (error) {
      if (uploadedKeys.length > 0) {
        await Promise.allSettled(
          uploadedKeys.map((k) => this.storageDriver.deleteFile(k)),
        );
      }
      throw error;
    }
  }

  async deleteFile(fileKey: string, user: JwtPayload): Promise<void> {
    const parts = fileKey.split('/');
    if (parts.length !== 3 || parts[0] !== 'images' || !parts[1] || !parts[2]) {
      throw new BadRequestException(
        'Invalid file key format. Expected format: images/{userId}/{filename}',
      );
    }

    const [, authorId, filename] = parts;

    const UUID_FILENAME_REGEX =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|jpeg|png|webp)$/i;

    if (!UUID_FILENAME_REGEX.test(filename)) {
      throw new BadRequestException('Invalid filename in file key');
    }

    const isAuthor = user.sub === authorId;

    const dbUser = await this.usersService.findById(user.sub);
    const isAdmin = dbUser?.role === UserRole.ADMIN;

    if (!isAuthor && !isAdmin) {
      throw new ForbiddenException(
        'You do not have permission to delete this file',
      );
    }

    await this.storageDriver.deleteFile(fileKey);
  }
}
