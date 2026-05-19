import { PrismaService } from '../../prisma/prisma.service';
import { UserRole } from '@dersoo/types';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(email: string, passwordHash: string, name: string, role: UserRole): Promise<{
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
    findOneByEmail(email: string): Promise<{
        tutorProfile: {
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
    findOneById(id: string): Promise<{
        tutorProfile: {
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
    update(id: string, data: {
        name?: string;
        avatar?: string;
        bio?: string;
        email?: string;
        phone?: string;
        password?: string;
    }): Promise<{
        id: string;
        email: string;
        name: string;
        role: string;
        avatar: string;
        bio: string;
        phone: string;
        isVerified: boolean;
    }>;
}
