import { PrismaService } from '../../../prisma/prisma.service';
import { UserRole } from '@dersoo/types';
export declare class AdminService {
    private prisma;
    constructor(prisma: PrismaService);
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
    updateUserRole(userId: string, role: UserRole, adminId: string, ipAddress?: string): Promise<{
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
    updateUserVerification(userId: string, isVerified: boolean, adminId: string, ipAddress?: string): Promise<{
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
    deleteUser(userId: string, adminId: string, ipAddress?: string): Promise<{
        success: boolean;
    }>;
    listAllCourses(): Promise<({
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
    moderateCourse(courseId: string, approve: boolean, adminId: string, ipAddress?: string): Promise<{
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
    createDispute(studentId: string, bookingId: string, tutorId: string, reason: string, details: string): Promise<{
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
    resolveDispute(disputeId: string, resolution: string, status: string, adminId: string, ipAddress?: string): Promise<{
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
