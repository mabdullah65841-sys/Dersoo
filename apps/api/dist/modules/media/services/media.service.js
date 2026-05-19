"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MediaService = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
let MediaService = class MediaService {
    constructor() {
        this.uploadRootDir = './uploads';
        this.ensureDirsExist();
    }
    ensureDirsExist() {
        const dirs = [
            this.uploadRootDir,
            (0, path_1.join)(this.uploadRootDir, 'avatars'),
            (0, path_1.join)(this.uploadRootDir, 'videos'),
            (0, path_1.join)(this.uploadRootDir, 'courses'),
        ];
        for (const dir of dirs) {
            if (!(0, fs_1.existsSync)(dir)) {
                (0, fs_1.mkdirSync)(dir, { recursive: true });
            }
        }
    }
    validateImage(file) {
        if (!file) {
            throw new common_1.BadRequestException('No image file uploaded');
        }
        const allowedMimeTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp'];
        if (!allowedMimeTypes.includes(file.mimetype)) {
            throw new common_1.BadRequestException(`Invalid file type. Supported types: ${allowedMimeTypes.join(', ')}`);
        }
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            throw new common_1.BadRequestException('Image size exceeds 5MB limit.');
        }
    }
    validateVideo(file) {
        if (!file) {
            throw new common_1.BadRequestException('No video file uploaded');
        }
        const allowedMimeTypes = ['video/mp4', 'video/quicktime', 'video/webm'];
        if (!allowedMimeTypes.includes(file.mimetype)) {
            throw new common_1.BadRequestException(`Invalid file type. Supported types: ${allowedMimeTypes.join(', ')}`);
        }
        const maxSize = 100 * 1024 * 1024;
        if (file.size > maxSize) {
            throw new common_1.BadRequestException('Video size exceeds 100MB limit.');
        }
    }
};
exports.MediaService = MediaService;
exports.MediaService = MediaService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], MediaService);
//# sourceMappingURL=media.service.js.map