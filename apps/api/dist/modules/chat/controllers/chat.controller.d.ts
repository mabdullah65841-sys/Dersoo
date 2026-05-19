import { Response } from 'express';
import { ChatService } from '../services/chat.service';
import { CreateConversationDto } from '../dto/create-conversation.dto';
import { SendMessageDto } from '../dto/send-message.dto';
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    createConversation(req: any, createConversationDto: CreateConversationDto): Promise<{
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
    getConversations(req: any): Promise<({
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
            conversationId: string;
            senderId: string;
            fileName: string | null;
            fileSize: string | null;
        })[];
    } & {
        id: string;
        createdAt: Date;
    })[]>;
    getMessages(req: any, id: string): Promise<({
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
        conversationId: string;
        senderId: string;
        fileName: string | null;
        fileSize: string | null;
    })[]>;
    sendMessage(req: any, id: string, sendMessageDto: SendMessageDto): Promise<{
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
        conversationId: string;
        senderId: string;
        fileName: string | null;
        fileSize: string | null;
    }>;
    uploadFile(file: any): Promise<{
        success: boolean;
        fileUrl: string;
        fileName: any;
        fileSize: string;
    }>;
    serveFile(filename: string, res: Response): Promise<void | Response<any, Record<string, any>>>;
}
