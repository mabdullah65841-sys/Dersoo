import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { TutorsService } from './tutors.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@dersoo/types';
import { JwtService } from '@nestjs/jwt';

@Controller('tutors')
export class TutorsController {
  constructor(
    private readonly tutorsService: TutorsService,
    private readonly jwtService: JwtService
  ) {}

  @Get()
  async findAll(
    @Query('query') query?: string,
    @Query('skill') skill?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('approvedOnly') approvedOnly?: string
  ) {
    return this.tutorsService.findAll({
      query,
      skill,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      approvedOnly: approvedOnly !== 'false',
    });
  }

  @Get('favorites')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  async getFavorites(@Req() req) {
    return this.tutorsService.getFavorites(req.user.sub);
  }

  @Get('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  async getMyProfile(@Req() req) {
    return this.tutorsService.findOneByUserId(req.user.sub);
  }

  @Patch('profile/me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  async updateMyProfile(@Req() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.tutorsService.updateProfile(req.user.sub, updateProfileDto);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req) {
    // Optional JWT parse to determine favorited status
    let userId: string | undefined = undefined;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const payload = await this.jwtService.verifyAsync(token, {
          secret: process.env.JWT_SECRET || 'dersoo-super-secret-key-12345',
        });
        userId = payload.sub;
      } catch (e) {
        // Suppress token parse errors for optional auth
      }
    }
    return this.tutorsService.findOne(id, userId);
  }

  @Post(':id/reviews')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  async addReview(
    @Param('id') id: string,
    @Req() req,
    @Body() createReviewDto: CreateReviewDto
  ) {
    return this.tutorsService.addReview(req.user.sub, id, createReviewDto);
  }

  @Post(':id/favorite')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  async toggleFavorite(@Param('id') id: string, @Req() req) {
    return this.tutorsService.toggleFavorite(req.user.sub, id);
  }

  @Post(':id/verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async verifyTutor(
    @Param('id') id: string,
    @Body('isApproved') isApproved: boolean
  ) {
    if (isApproved === undefined) {
      throw new BadRequestException('isApproved field is required');
    }
    return this.tutorsService.verifyTutor(id, isApproved);
  }
}
