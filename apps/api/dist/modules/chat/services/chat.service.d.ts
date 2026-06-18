import { PrismaService } from '../../../prisma/prisma.service';
export declare class ChatService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findOrCreateConversation(userId: string, participantId: string): Promise<{
        participants: ({
            user: {
                id: string;
                email: string;
                name: string;
                role: string;
            };
        } & {
            id: string;
            userId: string;
            conversationId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
    }>;
    createGroupConversation(userId: string, participantIds: string[], title: string): Promise<{
        participants: ({
            user: {
                id: string;
                email: string;
                name: string;
                role: string;
            };
        } & {
            id: string;
            userId: string;
            conversationId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
    }>;
    getConversations(userId: string): Promise<({
        participants: ({
            user: {
                id: string;
                email: string;
                name: string;
                role: string;
            };
        } & {
            id: string;
            userId: string;
            conversationId: string;
        })[];
        messages: ({
            sender: {
                id: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            content: string;
            fileUrl: string | null;
            fileSize: string | null;
            conversationId: string;
            senderId: string;
            fileName: string | null;
        })[];
    } & {
        id: string;
        createdAt: Date;
    })[]>;
    getMessages(conversationId: string, userId: string): Promise<({
        sender: {
            id: string;
            email: string;
            name: string;
            role: string;
        };
    } & {
        id: string;
        createdAt: Date;
        content: string;
        fileUrl: string | null;
        fileSize: string | null;
        conversationId: string;
        senderId: string;
        fileName: string | null;
    })[]>;
    sendMessage(conversationId: string, senderId: string, content: string, fileData?: {
        fileUrl?: string;
        fileName?: string;
        fileSize?: string;
    }): Promise<{
        sender: {
            id: string;
            email: string;
            name: string;
            role: string;
        };
    } & {
        id: string;
        createdAt: Date;
        content: string;
        fileUrl: string | null;
        fileSize: string | null;
        conversationId: string;
        senderId: string;
        fileName: string | null;
    }>;
}
