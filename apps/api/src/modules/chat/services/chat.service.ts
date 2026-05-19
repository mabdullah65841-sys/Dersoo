import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) { }

  async findOrCreateConversation(userId: string, participantId: string) {
    if (userId === participantId) {
      throw new ForbiddenException('Cannot start a conversation with yourself.');
    }

    // Look for an existing conversation with EXACTLY these two participants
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

    // Create a new direct conversation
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

  async createGroupConversation(userId: string, participantIds: string[], title: string) {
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

  async getConversations(userId: string) {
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

  async getMessages(conversationId: string, userId: string) {
    // Check if user is a participant of this conversation
    const isParticipant = await this.prisma.participant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
    });

    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this conversation.');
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

  async sendMessage(
    conversationId: string,
    senderId: string,
    content: string,
    fileData?: { fileUrl?: string; fileName?: string; fileSize?: string },
  ) {
    // Check if user is a participant of this conversation
    const isParticipant = await this.prisma.participant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId: senderId,
        },
      },
    });

    if (!isParticipant) {
      throw new ForbiddenException('You are not a participant in this conversation.');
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
}
