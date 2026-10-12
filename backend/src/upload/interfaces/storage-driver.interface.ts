import 'multer';

export const STORAGE_DRIVER_TOKEN = 'STORAGE_DRIVER_TOKEN';

export interface StorageDriver {
  uploadFile(file: Express.Multer.File, key: string): Promise<string>;
  deleteFile(key: string): Promise<void>;
  getFileUrl(key: string): string;
}
