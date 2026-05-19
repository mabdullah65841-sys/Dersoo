import { Response } from 'express';
import { MediaService } from '../services/media.service';
export declare class MediaController {
    private readonly mediaService;
    constructor(mediaService: MediaService);
    uploadAvatar(file: Express.Multer.File): Promise<{
        success: boolean;
        url: string;
        filename: string;
        size: number;
    }>;
    uploadVideo(file: Express.Multer.File): Promise<{
        success: boolean;
        url: string;
        filename: string;
        size: number;
    }>;
    serveFile(type: string, filename: string, res: Response): Promise<void>;
}
