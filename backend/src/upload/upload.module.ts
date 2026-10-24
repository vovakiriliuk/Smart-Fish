import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { STORAGE_DRIVER_TOKEN } from './interfaces/storage-driver.interface';
import { LocalStorageDriver } from './drivers/local-storage.driver';
import { R2StorageDriver } from './drivers/r2-storage.driver';
import { UploadService } from './upload.service';
import { UsersModule } from 'src/users/users.module';
import { UploadController } from './upload.controller';

@Module({
  imports: [ConfigModule, forwardRef(() => UsersModule)],
  providers: [
    {
      provide: STORAGE_DRIVER_TOKEN,
      useFactory: (config: ConfigService) => {
        const driver = config.get<string>('STORAGE_DRIVER');
        return driver === 'r2'
          ? new R2StorageDriver(config)
          : new LocalStorageDriver(config);
      },
      inject: [ConfigService],
    },
    UploadService,
  ],
  exports: [STORAGE_DRIVER_TOKEN, UploadService],
  controllers: [UploadController],
})
export class UploadModule {}
