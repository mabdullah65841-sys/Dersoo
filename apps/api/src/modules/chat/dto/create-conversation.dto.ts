import { IsString, IsNotEmpty, IsOptional, IsArray } from 'class-validator';

export class CreateConversationDto {
  @IsString()
  @IsNotEmpty()
  participantId: string; // The userId to start a conversation with

  @IsOptional()
  @IsString()
  title?: string; // Optional title for group chats

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  groupIds?: string[]; // Optional multiple user IDs for group chats
}
