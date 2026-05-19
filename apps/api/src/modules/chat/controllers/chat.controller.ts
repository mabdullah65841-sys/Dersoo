import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Req,
  Res,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { Response } from 'express';
import { ChatService } from '../services/chat.service';
import { CreateConversationDto } from '../dto/create-conversation.dto';
import { SendMessageDto } from '../dto/send-message.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { existsSync, mkdirSync } from 'fs';

// Ensure uploads folder exists
const uploadPath = './uploads';
if (!existsSync(uploadPath)) {
  mkdirSync(uploadPath, { recursive: true });
}

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async createConversation(@Req() req, @Body() createConversationDto: CreateConversationDto) {
    if (createConversationDto.groupIds && createConversationDto.groupIds.length > 0) {
      return this.chatService.createGroupConversation(
        req.user.sub,
        createConversationDto.groupIds,
        createConversationDto.title || 'Group Chat',
      );
    }
    return this.chatService.findOrCreateConversation(req.user.sub, createConversationDto.participantId);
  }

  @Get('conversations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getConversations(@Req() req) {
    return this.chatService.getConversations(req.user.sub);
  }

  @Get('conversations/:id/messages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getMessages(@Req() req, @Param('id') id: string) {
    return this.chatService.getMessages(id, req.user.sub);
  }

  @Post('conversations/:id/messages')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async sendMessage(
    @Req() req,
    @Param('id') id: string,
    @Body() sendMessageDto: SendMessageDto,
  ) {
    return this.chatService.sendMessage(id, req.user.sub, sendMessageDto.content, {
      fileUrl: sendMessageDto.fileUrl,
      fileName: sendMessageDto.fileName,
      fileSize: sendMessageDto.fileSize,
    });
  }

  @Post('upload')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
    }),
  )
  async uploadFile(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded or file too large.');
    }
    
    // Construct real download URL pointing to this API server's static upload mount
    const fileUrl = `http://localhost:4000/api/chat/files/${file.filename}`;
    const fileSizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    
    return {
      success: true,
      fileUrl,
      fileName: file.originalname,
      fileSize: `${fileSizeInMB} MB`,
    };
  }

  // Unguarded static file service endpoint
  @Get('files/:filename')
  async serveFile(@Param('filename') filename: string, @Res() res: Response) {
    const filePath = join(process.cwd(), 'uploads', filename);
    if (!existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found.' });
    }
    return res.sendFile(filePath);
  }
}
