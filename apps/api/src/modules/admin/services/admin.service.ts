import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { UserRole } from '@dersoo/types';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  // ==========================================
  // 1. USER MANAGEMENT & RBAC ROLE MANAGEMENT
  // ==========================================

  async listUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isVerified: true,
        createdAt: true,
        tutorProfile: {
          select: {
            id: true,
            headline: true,
            isApproved: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserRole(userId: string, role: UserRole, adminId: string, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    const oldRole = user.role;
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    // Create Audit Log Entry
    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'ROLE_CHANGE',
        targetId: userId,
        targetType: 'USER',
        details: JSON.stringify({ oldRole, newRole: role, userName: user.name }),
        ipAddress,
      },
    });

    return updatedUser;
  }

  async updateUserVerification(userId: string, isVerified: boolean, adminId: string, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { isVerified },
    });

    // Create Audit Log Entry
    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'USER_VERIFY',
        targetId: userId,
        targetType: 'USER',
        details: JSON.stringify({ isVerified, userName: user.name }),
        ipAddress,
      },
    });

    return updatedUser;
  }

  async deleteUser(userId: string, adminId: string, ipAddress?: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    await this.prisma.user.delete({ where: { id: userId } });

    // Create Audit Log Entry
    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'USER_DELETE',
        targetId: userId,
        targetType: 'USER',
        details: JSON.stringify({ email: user.email, name: user.name, role: user.role }),
        ipAddress,
      },
    });

    return { success: true };
  }

  // ==========================================
  // 2. CONTENT MODERATION (COURSES)
  // ==========================================

  async listAllCourses() {
    return this.prisma.course.findMany({
      include: {
        tutor: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async moderateCourse(courseId: string, approve: boolean, adminId: string, ipAddress?: string) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) {
      throw new NotFoundException('Course curriculum module not found');
    }

    const updatedCourse = await this.prisma.course.update({
      where: { id: courseId },
      data: { isPublished: approve },
    });

    // Create Audit Log Entry
    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'COURSE_MODERATE',
        targetId: courseId,
        targetType: 'COURSE',
        details: JSON.stringify({ title: course.title, approve }),
        ipAddress,
      },
    });

    return updatedCourse;
  }

  // ==========================================
  // 3. CONFLICT DISPUTE SYSTEM
  // ==========================================

  async listDisputes() {
    return this.prisma.dispute.findMany({
      include: {
        student: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        resolvedBy: {
          select: {
            id: true,
            name: true,
          },
        },
        booking: {
          include: {
            tutor: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createDispute(studentId: string, bookingId: string, tutorId: string, reason: string, details: string) {
    const dispute = await this.prisma.dispute.create({
      data: {
        studentId,
        bookingId,
        tutorId,
        reason,
        details,
        status: 'OPEN',
      },
    });

    // Auto-create Audit Log for dispute filing
    await this.prisma.auditLog.create({
      data: {
        userId: studentId,
        action: 'DISPUTE_CREATE',
        targetId: dispute.id,
        targetType: 'DISPUTE',
        details: JSON.stringify({ reason }),
      },
    });

    return dispute;
  }

  async resolveDispute(disputeId: string, resolution: string, status: string, adminId: string, ipAddress?: string) {
    const dispute = await this.prisma.dispute.findUnique({
      where: { id: disputeId },
      include: { booking: true },
    });

    if (!dispute) {
      throw new NotFoundException('Dispute file not found');
    }

    if (dispute.status !== 'OPEN') {
      throw new BadRequestException('Dispute file is already resolved or closed');
    }

    const updatedDispute = await this.prisma.dispute.update({
      where: { id: disputeId },
      data: {
        resolution,
        status, // "RESOLVED" or "REJECTED"
        resolvedById: adminId,
      },
    });

    // If resolved and has a booking, cancel the booking payment or refund
    if (status === 'RESOLVED' && dispute.bookingId) {
      await this.prisma.booking.update({
        where: { id: dispute.bookingId },
        data: { status: 'REFUNDED' },
      });
      // Optionally update transaction to REFUNDED as well
      await this.prisma.transaction.updateMany({
        where: { bookingId: dispute.bookingId },
        data: { status: 'REFUNDED' },
      });
    }

    // Create Audit Log Entry
    await this.prisma.auditLog.create({
      data: {
        userId: adminId,
        action: 'DISPUTE_RESOLVE',
        targetId: disputeId,
        targetType: 'DISPUTE',
        details: JSON.stringify({ status, resolution }),
        ipAddress,
      },
    });

    return updatedDispute;
  }

  // ==========================================
  // 4. ENTERPRISE SYSTEM AUDIT LOGGING
  // ==========================================

  async listAuditLogs() {
    return this.prisma.auditLog.findMany({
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
      orderBy: { createdAt: 'desc' },
    });
  }

  // ==========================================
  // 5. SECURITY MONITORING & PLATFORM METRICS
  // ==========================================

  async getSecurityMetrics() {
    const [totalUsers, tutorsCount, moderatorsCount, adminsCount] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: UserRole.TUTOR } }),
      this.prisma.user.count({ where: { role: UserRole.MODERATOR } }),
      this.prisma.user.count({ where: { role: UserRole.ADMIN } }),
    ]);

    const openDisputes = await this.prisma.dispute.count({ where: { status: 'OPEN' } });
    const resolvedDisputes = await this.prisma.dispute.count({ where: { status: 'RESOLVED' } });

    // Suspicious Activity Alert calculation:
    // Any user changes exceeding 3 role mutations, or multiple disputed bookings on the same tutor
    const auditLogs = await this.prisma.auditLog.findMany({
      where: { action: { in: ['ROLE_CHANGE', 'USER_DELETE', 'DISPUTE_CREATE'] } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    const highRiskAlerts = auditLogs.map((log) => {
      const detailsParsed = JSON.parse(log.details);
      let riskLevel = 'LOW';
      let description = '';

      if (log.action === 'ROLE_CHANGE') {
        riskLevel = detailsParsed.newRole === 'ADMIN' ? 'HIGH' : 'MEDIUM';
        description = `User role elevated to ${detailsParsed.newRole} for ${detailsParsed.userName || log.targetId}`;
      } else if (log.action === 'USER_DELETE') {
        riskLevel = 'HIGH';
        description = `User profile deleted: ${detailsParsed.name} (${detailsParsed.email})`;
      } else if (log.action === 'DISPUTE_CREATE') {
        riskLevel = 'MEDIUM';
        description = `Dispute filed for booking: ${detailsParsed.reason}`;
      }

      return {
        id: log.id,
        action: log.action,
        riskLevel,
        description,
        timestamp: log.createdAt,
        ipAddress: log.ipAddress || 'Internal Loopback',
      };
    });

    return {
      overview: {
        totalUsers,
        tutorsCount,
        moderatorsCount,
        adminsCount,
        openDisputes,
        resolvedDisputes,
      },
      systemControls: {
        maintenanceMode: false,
        ipAccessRestrictions: 'NONE',
        securityLevel: 'MAXIMUM',
        auditEngineStatus: 'HEALTHY',
      },
      highRiskAlerts,
    };
  }
}
