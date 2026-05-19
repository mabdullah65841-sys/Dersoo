export declare class MediaService {
    private readonly uploadRootDir;
    constructor();
    private ensureDirsExist;
    validateImage(file: Express.Multer.File): void;
    validateVideo(file: Express.Multer.File): void;
}
