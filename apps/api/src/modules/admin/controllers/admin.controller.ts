import { Controller, Get, Patch, Delete, Post, Body, Param, UseGuards, Req, Ip } from '@nestjs/common';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '@dersoo/types';
import { AdminService } from '../services/admin.service';
import { UpdateUserRoleDto } from '../dto/update-user-role.dto';
import { UpdateUserVerificationDto } from '../dto/update-user-verification.dto';
import { ResolveDisputeDto } from '../dto/resolve-dispute.dto';
import { CreateDisputeDto } from '../dto/create-dispute.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AdminController {
  constructor(private adminService: AdminService) {}

  // ==========================================
  // 1. USER & ROLE MANAGEMENT
  // ==========================================

  @Get('users')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async listUsers() {
    return this.adminService.listUsers();
  }

  @Patch('users/:id/role')
  @Roles(UserRole.ADMIN)
  async updateUserRole(
    @Param('id') id: string,
    @Body() dto: UpdateUserRoleDto,
    @Req() req: any,
    @Ip() ip: string
  ) {
    const adminId = req.user.id;
    return this.adminService.updateUserRole(id, dto.role, adminId, ip);
  }

  @Patch('users/:id/verify')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async updateUserVerification(
    @Param('id') id: string,
    @Body() dto: UpdateUserVerificationDto,
    @Req() req: any,
    @Ip() ip: string
  ) {
    const adminId = req.user.id;
    return this.adminService.updateUserVerification(id, dto.isVerified, adminId, ip);
  }

  @Delete('users/:id')
  @Roles(UserRole.ADMIN)
  async deleteUser(
    @Param('id') id: string,
    @Req() req: any,
    @Ip() ip: string
  ) {
    const adminId = req.user.id;
    return this.adminService.deleteUser(id, adminId, ip);
  }

  // ==========================================
  // 2. COURSE CONTENT MODERATION
  // ==========================================

  @Get('courses')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async listCourses() {
    return this.adminService.listAllCourses();
  }

  @Patch('courses/:id/moderate')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async moderateCourse(
    @Param('id') id: string,
    @Body('approve') approve: boolean,
    @Req() req: any,
    @Ip() ip: string
  ) {
    const adminId = req.user.id;
    return this.adminService.moderateCourse(id, approve, adminId, ip);
  }

  // ==========================================
  // 3. BOOKINGS & PAYMENTS DISPUTE DESK
  // ==========================================

  @Get('disputes')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async listDisputes() {
    return this.adminService.listDisputes();
  }

  @Post('disputes')
  async createDispute(
    @Body() dto: CreateDisputeDto,
    @Req() req: any
  ) {
    const studentId = req.user.id;
    return this.adminService.createDispute(studentId, dto.bookingId, dto.tutorId, dto.reason, dto.details);
  }

  @Patch('disputes/:id/resolve')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR)
  async resolveDispute(
    @Param('id') id: string,
    @Body() dto: ResolveDisputeDto,
    @Req() req: any,
    @Ip() ip: string
  ) {
    const adminId = req.user.id;
    return this.adminService.resolveDispute(id, dto.resolution, dto.status, adminId, ip);
  }

  // ==========================================
  // 4. AUDIT TRAILS & LOGGING
  // ==========================================

  @Get('audit-logs')
  @Roles(UserRole.ADMIN)
  async listAuditLogs() {
    return this.adminService.listAuditLogs();
  }

  // ==========================================
  // 5. SECURITY MONITORING SYSTEMS
  // ==========================================

  @Get('security-metrics')
  @Roles(UserRole.ADMIN)
  async getSecurityMetrics() {
    return this.adminService.getSecurityMetrics();
  }
}
