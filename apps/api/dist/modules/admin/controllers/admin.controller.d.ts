import { AdminService } from '../services/admin.service';
import { UpdateUserRoleDto } from '../dto/update-user-role.dto';
import { UpdateUserVerificationDto } from '../dto/update-user-verification.dto';
import { ResolveDisputeDto } from '../dto/resolve-dispute.dto';
import { CreateDisputeDto } from '../dto/create-dispute.dto';
export declare class AdminController {
    private adminService;
    constructor(adminService: AdminService);
    listUsers(): Promise<{
        tutorProfile: {
            id: string;
            headline: string;
            isApproved: boolean;
        };
        id: string;
        email: string;
        name: string;
        role: string;
        isVerified: boolean;
        createdAt: Date;
    }[]>;
    updateUserRole(id: string, dto: UpdateUserRoleDto, req: any, ip: string): Promise<{
        id: string;
        email: string;
        passwordHash: string;
        name: string;
        role: string;
        avatar: string | null;
        bio: string | null;
        phone: string | null;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateUserVerification(id: string, dto: UpdateUserVerificationDto, req: any, ip: string): Promise<{
        id: string;
        email: string;
        passwordHash: string;
        name: string;
        role: string;
        avatar: string | null;
        bio: string | null;
        phone: string | null;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteUser(id: string, req: any, ip: string): Promise<{
        success: boolean;
    }>;
    listCourses(): Promise<({
        tutor: {
            user: {
                id: string;
                email: string;
                name: string;
            };
        } & {
            id: string;
            bio: string | null;
            createdAt: Date;
            updatedAt: Date;
            headline: string | null;
            hourlyRate: import("@prisma/client/runtime/library").Decimal | null;
            skills: string;
            languages: string;
            experience: string;
            certifications: string;
            videoUrl: string | null;
            rating: number;
            reviewCount: number;
            isApproved: boolean;
            userId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        tutorId: string;
        title: string;
        description: string;
        price: import("@prisma/client/runtime/library").Decimal;
        isPublished: boolean;
        imageUrl: string | null;
    })[]>;
    moderateCourse(id: string, approve: boolean, req: any, ip: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        type: string;
        tutorId: string;
        title: string;
        description: string;
        price: import("@prisma/client/runtime/library").Decimal;
        isPublished: boolean;
        imageUrl: string | null;
    }>;
    listDisputes(): Promise<({
        booking: {
            tutor: {
                user: {
                    id: string;
                    email: string;
                    name: string;
                };
            } & {
                id: string;
                bio: string | null;
                createdAt: Date;
                updatedAt: Date;
                headline: string | null;
                hourlyRate: import("@prisma/client/runtime/library").Decimal | null;
                skills: string;
                languages: string;
                experience: string;
                certifications: string;
                videoUrl: string | null;
                rating: number;
                reviewCount: number;
                isApproved: boolean;
                userId: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            studentId: string;
            tutorId: string;
            status: string;
            startTime: Date;
            endTime: Date;
        };
        student: {
            id: string;
            email: string;
            name: string;
        };
        resolvedBy: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        studentId: string;
        tutorId: string;
        status: string;
        bookingId: string | null;
        details: string;
        reason: string;
        resolution: string | null;
        resolvedById: string | null;
    })[]>;
    createDispute(dto: CreateDisputeDto, req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        studentId: string;
        tutorId: string;
        status: string;
        bookingId: string | null;
        details: string;
        reason: string;
        resolution: string | null;
        resolvedById: string | null;
    }>;
    resolveDispute(id: string, dto: ResolveDisputeDto, req: any, ip: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        studentId: string;
        tutorId: string;
        status: string;
        bookingId: string | null;
        details: string;
        reason: string;
        resolution: string | null;
        resolvedById: string | null;
    }>;
    listAuditLogs(): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string | null;
        action: string;
        targetId: string | null;
        targetType: string | null;
        details: string;
        ipAddress: string | null;
    })[]>;
    getSecurityMetrics(): Promise<{
        overview: {
            totalUsers: number;
            tutorsCount: number;
            moderatorsCount: number;
            adminsCount: number;
            openDisputes: number;
            resolvedDisputes: number;
        };
        systemControls: {
            maintenanceMode: boolean;
            ipAccessRestrictions: string;
            securityLevel: string;
            auditEngineStatus: string;
        };
        highRiskAlerts: {
            id: string;
            action: string;
            riskLevel: string;
            description: string;
            timestamp: Date;
            ipAddress: string;
        }[];
    }>;
}
