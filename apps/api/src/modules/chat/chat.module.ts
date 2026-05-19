import { Module } from '@nestjs/common';
import { ChatController } from './controllers/chat.controller';
import { NotificationController } from './controllers/notification.controller';
import { ChatService } from './services/chat.service';
import { ChatGateway } from '../../gateways/chat.gateway';

@Module({
  controllers: [ChatController, NotificationController],
  providers: [ChatService, ChatGateway],
  exports: [ChatService, ChatGateway],
})
export class ChatModule {}
