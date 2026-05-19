import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { AnalyticsService } from '../services/analytics.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '@dersoo/types';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('student')
  @Roles(UserRole.STUDENT, UserRole.ADMIN)
  async getStudentAnalytics(@Req() req: any) {
    const studentId = req.user.sub || req.user.id;
    return this.analyticsService.getStudentAnalytics(studentId);
  }

  @Get('tutor')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  async getTutorAnalytics(@Req() req: any) {
    const userId = req.user.sub || req.user.id;
    return this.analyticsService.getTutorAnalytics(userId);
  }

  @Get('admin')
  @Roles(UserRole.ADMIN)
  async getAdminAnalytics() {
    return this.analyticsService.getAdminAnalytics();
  }
}
