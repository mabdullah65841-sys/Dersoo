import { Injectable, BadRequestException } from '@nestjs/common';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';

@Injectable()
export class MediaService {
  private readonly uploadRootDir = './uploads';

  constructor() {
    this.ensureDirsExist();
  }

  private ensureDirsExist() {
    const dirs = [
      this.uploadRootDir,
      join(this.uploadRootDir, 'avatars'),
      join(this.uploadRootDir, 'videos'),
      join(this.uploadRootDir, 'courses'),
    ];

    for (const dir of dirs) {
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
    }
  }

  validateImage(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No image file uploaded');
    }

    const allowedMimeTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Supported types: ${allowedMimeTypes.join(', ')}`,
      );
    }

    // 5MB limit
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('Image size exceeds 5MB limit.');
    }
  }

  validateVideo(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No video file uploaded');
    }

    const allowedMimeTypes = ['video/mp4', 'video/quicktime', 'video/webm']; // quicktime is mov
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Supported types: ${allowedMimeTypes.join(', ')}`,
      );
    }

    // 100MB limit
    const maxSize = 100 * 1024 * 1024;
    if (file.size > maxSize) {
      throw new BadRequestException('Video size exceeds 100MB limit.');
    }
  }
}
