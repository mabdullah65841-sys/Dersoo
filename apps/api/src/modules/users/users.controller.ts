import {
  Controller,
  Patch,
  Body,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

class UpdateProfileDto {
  name?: string;
  avatar?: string;
  bio?: string;
  email?: string;
  phone?: string;
  password?: string;
}

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(@Req() req, @Body() dto: UpdateProfileDto) {
    const userId = req.user.sub;
    if (!dto.name && !dto.avatar && !dto.bio && !dto.email && !dto.phone && !dto.password) {
      throw new BadRequestException('No fields provided to update');
    }
    return this.usersService.update(userId, dto);
  }
}
