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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const jwt_1 = require("@nestjs/jwt");
const chat_service_1 = require("../modules/chat/services/chat.service");
const prisma_service_1 = require("../prisma/prisma.service");
let ChatGateway = class ChatGateway {
    constructor(jwtService, chatService, prisma) {
        this.jwtService = jwtService;
        this.chatService = chatService;
        this.prisma = prisma;
        this.activeUsers = new Map();
    }
    async handleConnection(client) {
        try {
            const token = this.extractToken(client);
            if (!token) {
                client.disconnect();
                return;
            }
            const payload = await this.jwtService.verifyAsync(token, {
                secret: process.env.JWT_SECRET || 'dersoo-super-secret-key-12345',
            });
            const userId = payload.sub;
            client.data.userId = userId;
            client.data.name = payload.name;
            const userSockets = this.activeUsers.get(userId) || [];
            userSockets.push(client.id);
            this.activeUsers.set(userId, userSockets);
            client.join(`user_${userId}`);
            this.server.emit('userOnline', { userId, name: payload.name });
            console.log(`🔌 Client connected: ${client.id} (User: ${userId})`);
        }
        catch (err) {
            console.error('WebSocket connection authentication failed:', err.message);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        const userId = client.data.userId;
        if (userId) {
            const userSockets = this.activeUsers.get(userId) || [];
            const updatedSockets = userSockets.filter((id) => id !== client.id);
            if (updatedSockets.length > 0) {
                this.activeUsers.set(userId, updatedSockets);
            }
            else {
                this.activeUsers.delete(userId);
                this.server.emit('userOffline', { userId });
            }
        }
        console.log(`🔌 Client disconnected: ${client.id}`);
    }
    extractToken(client) {
        if (client.handshake.auth && client.handshake.auth.token) {
            return client.handshake.auth.token;
        }
        if (client.handshake.query && client.handshake.query.token) {
            return client.handshake.query.token;
        }
        const authHeader = client.handshake.headers['authorization'];
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.substring(7);
        }
        return null;
    }
    handleJoinConversation(client, conversationId) {
        if (!conversationId)
            return { error: 'conversationId is required' };
        client.join(`conversation_${conversationId}`);
        return { success: true, joined: conversationId };
    }
    handleLeaveConversation(client, conversationId) {
        if (!conversationId)
            return { error: 'conversationId is required' };
        client.leave(`conversation_${conversationId}`);
        return { success: true, left: conversationId };
    }
    async handleSendMessage(client, data) {
        const senderId = client.data.userId;
        if (!senderId)
            return { error: 'Unauthenticated socket client' };
        try {
            const message = await this.chatService.sendMessage(data.conversationId, senderId, data.content, {
                fileUrl: data.fileUrl,
                fileName: data.fileName,
                fileSize: data.fileSize,
            });
            this.server.to(`conversation_${data.conversationId}`).emit('newMessage', message);
            const conversation = await this.prisma.conversation.findUnique({
                where: { id: data.conversationId },
                include: { participants: true },
            });
            if (conversation) {
                for (const participant of conversation.participants) {
                    if (participant.userId !== senderId) {
                        const isOnline = this.activeUsers.has(participant.userId);
                        const notification = await this.prisma.notification.create({
                            data: {
                                userId: participant.userId,
                                title: `New Message from ${client.data.name}`,
                                content: data.content.length > 60 ? `${data.content.substring(0, 60)}...` : data.content,
                                type: 'MESSAGE',
                            },
                        });
                        if (isOnline) {
                            this.server.to(`user_${participant.userId}`).emit('newNotification', notification);
                        }
                    }
                }
            }
            return { success: true, messageId: message.id };
        }
        catch (err) {
            return { error: err.message || 'Failed to deliver message' };
        }
    }
    handleTypingStart(client, conversationId) {
        const userId = client.data.userId;
        if (!userId || !conversationId)
            return;
        client.to(`conversation_${conversationId}`).emit('userTypingStart', {
            conversationId,
            userId,
            name: client.data.name,
        });
    }
    handleTypingEnd(client, conversationId) {
        const userId = client.data.userId;
        if (!userId || !conversationId)
            return;
        client.to(`conversation_${conversationId}`).emit('userTypingEnd', {
            conversationId,
            userId,
        });
    }
    async sendSystemNotification(userId, title, content, type) {
        try {
            const notification = await this.prisma.notification.create({
                data: {
                    userId,
                    title,
                    content,
                    type,
                },
            });
            this.server.to(`user_${userId}`).emit('newNotification', notification);
            return notification;
        }
        catch (err) {
            console.error('Failed to dispatch system notification:', err.message);
        }
    }
    getOnlineUsers() {
        return Array.from(this.activeUsers.keys());
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('joinConversation'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleJoinConversation", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leaveConversation'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleLeaveConversation", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('sendMessage'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleSendMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typingStart'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleTypingStart", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typingEnd'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", void 0)
], ChatGateway.prototype, "handleTypingEnd", null);
exports.ChatGateway = ChatGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        chat_service_1.ChatService,
        prisma_service_1.PrismaService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.js.map