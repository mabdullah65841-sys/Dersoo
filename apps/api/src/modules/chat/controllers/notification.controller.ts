import { Controller, Get, Patch, Post, Param, UseGuards, Req } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';

@Controller('notifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class NotificationController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getNotifications(@Req() req) {
    return this.prisma.notification.findMany({
      where: { userId: req.user.sub },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get('unread-count')
  async getUnreadCount(@Req() req) {
    const count = await this.prisma.notification.count({
      where: {
        userId: req.user.sub,
        isRead: false,
      },
    });
    return { count };
  }

  @Patch(':id/read')
  async markAsRead(@Req() req, @Param('id') id: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id },
    });

    if (!notification || notification.userId !== req.user.sub) {
      return { success: false, message: 'Notification not found' };
    }

    await this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });

    return { success: true };
  }

  @Post('read-all')
  async markAllAsRead(@Req() req) {
    await this.prisma.notification.updateMany({
      where: {
        userId: req.user.sub,
        isRead: false,
      },
      data: { isRead: true },
    });

    return { success: true };
  }
}
