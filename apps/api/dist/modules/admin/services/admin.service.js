"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const types_1 = require("@dersoo/types");
let AdminService = class AdminService {
    constructor(prisma) {
        this.prisma = prisma;
    }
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
    async updateUserRole(userId, role, adminId, ipAddress) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User profile not found');
        }
        const oldRole = user.role;
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: { role },
        });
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
    async updateUserVerification(userId, isVerified, adminId, ipAddress) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User profile not found');
        }
        const updatedUser = await this.prisma.user.update({
            where: { id: userId },
            data: { isVerified },
        });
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
    async deleteUser(userId, adminId, ipAddress) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User profile not found');
        }
        await this.prisma.user.delete({ where: { id: userId } });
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
    async moderateCourse(courseId, approve, adminId, ipAddress) {
        const course = await this.prisma.course.findUnique({ where: { id: courseId } });
        if (!course) {
            throw new common_1.NotFoundException('Course curriculum module not found');
        }
        const updatedCourse = await this.prisma.course.update({
            where: { id: courseId },
            data: { isPublished: approve },
        });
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
    async createDispute(studentId, bookingId, tutorId, reason, details) {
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
    async resolveDispute(disputeId, resolution, status, adminId, ipAddress) {
        const dispute = await this.prisma.dispute.findUnique({
            where: { id: disputeId },
            include: { booking: true },
        });
        if (!dispute) {
            throw new common_1.NotFoundException('Dispute file not found');
        }
        if (dispute.status !== 'OPEN') {
            throw new common_1.BadRequestException('Dispute file is already resolved or closed');
        }
        const updatedDispute = await this.prisma.dispute.update({
            where: { id: disputeId },
            data: {
                resolution,
                status,
                resolvedById: adminId,
            },
        });
        if (status === 'RESOLVED' && dispute.bookingId) {
            await this.prisma.booking.update({
                where: { id: dispute.bookingId },
                data: { status: 'REFUNDED' },
            });
            await this.prisma.transaction.updateMany({
                where: { bookingId: dispute.bookingId },
                data: { status: 'REFUNDED' },
            });
        }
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
    async getSecurityMetrics() {
        const [totalUsers, tutorsCount, moderatorsCount, adminsCount] = await Promise.all([
            this.prisma.user.count(),
            this.prisma.user.count({ where: { role: types_1.UserRole.TUTOR } }),
            this.prisma.user.count({ where: { role: types_1.UserRole.MODERATOR } }),
            this.prisma.user.count({ where: { role: types_1.UserRole.ADMIN } }),
        ]);
        const openDisputes = await this.prisma.dispute.count({ where: { status: 'OPEN' } });
        const resolvedDisputes = await this.prisma.dispute.count({ where: { status: 'RESOLVED' } });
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
            }
            else if (log.action === 'USER_DELETE') {
                riskLevel = 'HIGH';
                description = `User profile deleted: ${detailsParsed.name} (${detailsParsed.email})`;
            }
            else if (log.action === 'DISPUTE_CREATE') {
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
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map