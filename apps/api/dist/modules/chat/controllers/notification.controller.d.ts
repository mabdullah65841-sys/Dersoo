import { PrismaService } from '../../../prisma/prisma.service';
export declare class NotificationController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getNotifications(req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        content: string;
        title: string;
        isRead: boolean;
    }[]>;
    getUnreadCount(req: any): Promise<{
        count: number;
    }>;
    markAsRead(req: any, id: string): Promise<{
        success: boolean;
        message: string;
    } | {
        success: boolean;
        message?: undefined;
    }>;
    markAllAsRead(req: any): Promise<{
        success: boolean;
    }>;
}
