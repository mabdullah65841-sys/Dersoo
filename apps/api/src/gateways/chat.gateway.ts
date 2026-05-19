import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from '../modules/chat/services/chat.service';
import { PrismaService } from '../prisma/prisma.service';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Active online users mapping: userId -> socketId[] (supports multiple sessions per user)
  private activeUsers = new Map<string, string[]>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly chatService: ChatService,
    private readonly prisma: PrismaService,
  ) {}

  async handleConnection(client: Socket) {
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

      // Add to active users mapping
      const userSockets = this.activeUsers.get(userId) || [];
      userSockets.push(client.id);
      this.activeUsers.set(userId, userSockets);

      // Join user's individual user room for targeting specific system notifications
      client.join(`user_${userId}`);

      // Broadcast user online status to all connected sockets
      this.server.emit('userOnline', { userId, name: payload.name });
      
      console.log(`🔌 Client connected: ${client.id} (User: ${userId})`);
    } catch (err) {
      console.error('WebSocket connection authentication failed:', err.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      const userSockets = this.activeUsers.get(userId) || [];
      const updatedSockets = userSockets.filter((id) => id !== client.id);
      
      if (updatedSockets.length > 0) {
        this.activeUsers.set(userId, updatedSockets);
      } else {
        this.activeUsers.delete(userId);
        // Broadcast user offline status
        this.server.emit('userOffline', { userId });
      }
    }
    console.log(`🔌 Client disconnected: ${client.id}`);
  }

  private extractToken(client: Socket): string | null {
    // Check auth object from Socket.IO handshake
    if (client.handshake.auth && client.handshake.auth.token) {
      return client.handshake.auth.token;
    }
    // Check query params
    if (client.handshake.query && client.handshake.query.token) {
      return client.handshake.query.token as string;
    }
    // Check authorization header
    const authHeader = client.handshake.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }

  @SubscribeMessage('joinConversation')
  handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody('conversationId') conversationId: string,
  ) {
    if (!conversationId) return { error: 'conversationId is required' };
    
    // Put socket into conversation channel
    client.join(`conversation_${conversationId}`);
    return { success: true, joined: conversationId };
  }

  @SubscribeMessage('leaveConversation')
  handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody('conversationId') conversationId: string,
  ) {
    if (!conversationId) return { error: 'conversationId is required' };
    client.leave(`conversation_${conversationId}`);
    return { success: true, left: conversationId };
  }

  @SubscribeMessage('sendMessage')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string; content: string; fileUrl?: string; fileName?: string; fileSize?: string },
  ) {
    const senderId = client.data.userId;
    if (!senderId) return { error: 'Unauthenticated socket client' };

    try {
      const message = await this.chatService.sendMessage(
        data.conversationId,
        senderId,
        data.content,
        {
          fileUrl: data.fileUrl,
          fileName: data.fileName,
          fileSize: data.fileSize,
        },
      );

      // Broadcast the message in real-time to the conversation channel
      this.server.to(`conversation_${data.conversationId}`).emit('newMessage', message);

      // Create realtime notifications in DB & deliver them to other participants who are not currently active in room
      const conversation = await this.prisma.conversation.findUnique({
        where: { id: data.conversationId },
        include: { participants: true },
      });

      if (conversation) {
        for (const participant of conversation.participants) {
          if (participant.userId !== senderId) {
            // Check if participant is currently connected
            const isOnline = this.activeUsers.has(participant.userId);
            
            // Create notification record
            const notification = await this.prisma.notification.create({
              data: {
                userId: participant.userId,
                title: `New Message from ${client.data.name}`,
                content: data.content.length > 60 ? `${data.content.substring(0, 60)}...` : data.content,
                type: 'MESSAGE',
              },
            });

            // If online, deliver live notification event immediately
            if (isOnline) {
              this.server.to(`user_${participant.userId}`).emit('newNotification', notification);
            }
          }
        }
      }

      return { success: true, messageId: message.id };
    } catch (err) {
      return { error: err.message || 'Failed to deliver message' };
    }
  }

  @SubscribeMessage('typingStart')
  handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody('conversationId') conversationId: string,
  ) {
    const userId = client.data.userId;
    if (!userId || !conversationId) return;

    // Broadcast typing event to other sockets in conversation room
    client.to(`conversation_${conversationId}`).emit('userTypingStart', {
      conversationId,
      userId,
      name: client.data.name,
    });
  }

  @SubscribeMessage('typingEnd')
  handleTypingEnd(
    @ConnectedSocket() client: Socket,
    @MessageBody('conversationId') conversationId: string,
  ) {
    const userId = client.data.userId;
    if (!userId || !conversationId) return;

    client.to(`conversation_${conversationId}`).emit('userTypingEnd', {
      conversationId,
      userId,
    });
  }

  // Real-time helper accessible internally inside backend services
  async sendSystemNotification(userId: string, title: string, content: string, type: string) {
    try {
      const notification = await this.prisma.notification.create({
        data: {
          userId,
          title,
          content,
          type,
        },
      });

      // Emit realtime socket event if online
      this.server.to(`user_${userId}`).emit('newNotification', notification);
      return notification;
    } catch (err) {
      console.error('Failed to dispatch system notification:', err.message);
    }
  }

  // Get active online users list
  getOnlineUsers() {
    return Array.from(this.activeUsers.keys());
  }
}
