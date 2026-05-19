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
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let ChatService = class ChatService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findOrCreateConversation(userId, participantId) {
        if (userId === participantId) {
            throw new common_1.ForbiddenException('Cannot start a conversation with yourself.');
        }
        const existingConversation = await this.prisma.conversation.findFirst({
            where: {
                AND: [
                    { participants: { some: { userId } } },
                    { participants: { some: { userId: participantId } } },
                ],
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        },
                    },
                },
            },
        });
        if (existingConversation) {
            return existingConversation;
        }
        return this.prisma.conversation.create({
            data: {
                participants: {
                    create: [
                        { userId },
                        { userId: participantId },
                    ],
                },
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async createGroupConversation(userId, participantIds, title) {
        const allParticipantIds = Array.from(new Set([userId, ...participantIds]));
        return this.prisma.conversation.create({
            data: {
                participants: {
                    create: allParticipantIds.map((id) => ({ userId: id })),
                },
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async getConversations(userId) {
        const participantRecords = await this.prisma.participant.findMany({
            where: { userId },
            select: { conversationId: true },
        });
        const conversationIds = participantRecords.map((p) => p.conversationId);
        if (conversationIds.length === 0) {
            return [];
        }
        return this.prisma.conversation.findMany({
            where: {
                id: { in: conversationIds },
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        },
                    },
                },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1,
                    include: {
                        sender: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }
    async getMessages(conversationId, userId) {
        const isParticipant = await this.prisma.participant.findUnique({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId,
                },
            },
        });
        if (!isParticipant) {
            throw new common_1.ForbiddenException('You are not a participant in this conversation.');
        }
        return this.prisma.message.findMany({
            where: { conversationId },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
    }
    async sendMessage(conversationId, senderId, content, fileData) {
        const isParticipant = await this.prisma.participant.findUnique({
            where: {
                conversationId_userId: {
                    conversationId,
                    userId: senderId,
                },
            },
        });
        if (!isParticipant) {
            throw new common_1.ForbiddenException('You are not a participant in this conversation.');
        }
        return this.prisma.message.create({
            data: {
                conversationId,
                senderId,
                content,
                fileUrl: fileData?.fileUrl || null,
                fileName: fileData?.fileName || null,
                fileSize: fileData?.fileSize || null,
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true,
                    },
                },
            },
        });
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ChatService);
//# sourceMappingURL=chat.service.js.map