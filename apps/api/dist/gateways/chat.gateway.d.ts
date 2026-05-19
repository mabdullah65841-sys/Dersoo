import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from '../modules/chat/services/chat.service';
import { PrismaService } from '../prisma/prisma.service';
export declare class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly jwtService;
    private readonly chatService;
    private readonly prisma;
    server: Server;
    private activeUsers;
    constructor(jwtService: JwtService, chatService: ChatService, prisma: PrismaService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    private extractToken;
    handleJoinConversation(client: Socket, conversationId: string): {
        error: string;
        success?: undefined;
        joined?: undefined;
    } | {
        success: boolean;
        joined: string;
        error?: undefined;
    };
    handleLeaveConversation(client: Socket, conversationId: string): {
        error: string;
        success?: undefined;
        left?: undefined;
    } | {
        success: boolean;
        left: string;
        error?: undefined;
    };
    handleSendMessage(client: Socket, data: {
        conversationId: string;
        content: string;
        fileUrl?: string;
        fileName?: string;
        fileSize?: string;
    }): Promise<{
        success: boolean;
        messageId: string;
        error?: undefined;
    } | {
        error: any;
        success?: undefined;
        messageId?: undefined;
    }>;
    handleTypingStart(client: Socket, conversationId: string): void;
    handleTypingEnd(client: Socket, conversationId: string): void;
    sendSystemNotification(userId: string, title: string, content: string, type: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        type: string;
        content: string;
        title: string;
        isRead: boolean;
    }>;
    getOnlineUsers(): string[];
}
