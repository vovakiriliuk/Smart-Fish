import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { StorageDriver } from '../interfaces/storage-driver.interface';

@Injectable()
export class LocalStorageDriver implements StorageDriver {
  private readonly appUrl: string;
  private readonly uploadDir: string;

  constructor(private readonly configService: ConfigService) {
    this.appUrl = this.configService.get<string>(
      'APP_URL',
      'http://localhost:3000',
    );
    this.uploadDir = path.resolve(process.cwd(), 'uploads');
  }

  async uploadFile(file: Express.Multer.File, key: string): Promise<string> {
    const cleanKey = key.replace(/^\/+/, '');
    const destinationPath = path.resolve(this.uploadDir, cleanKey);
    if (!destinationPath.startsWith(this.uploadDir)) {
      throw new BadRequestException('Path traversal is not allowed');
    }
    const directory = path.dirname(destinationPath);

    await fs.promises.mkdir(directory, { recursive: true });
    await fs.promises.writeFile(destinationPath, file.buffer);

    return this.getFileUrl(cleanKey);
  }

  async deleteFile(key: string): Promise<void> {
    const cleanKey = key.replace(/^\/+/, '');
    const filePath = path.resolve(this.uploadDir, cleanKey);
    if (!filePath.startsWith(this.uploadDir)) {
      throw new BadRequestException('Path traversal is not allowed');
    }

    try {
      await fs.promises.unlink(filePath);
    } catch (error: unknown) {
      const err = error as NodeJS.ErrnoException;
      if (err?.code !== 'ENOENT') {
        throw error;
      }
    }
  }

  getFileUrl(key: string): string {
    const cleanAppUrl = this.appUrl.replace(/\/+$/, '');
    const cleanKey = key.replace(/^\/+/, '');
    return `${cleanAppUrl}/uploads/${cleanKey}`;
  }
}
