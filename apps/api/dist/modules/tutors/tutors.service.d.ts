import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { Prisma } from '@prisma/client';
export declare class TutorsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(filters: {
        query?: string;
        skill?: string;
        minPrice?: number;
        maxPrice?: number;
        approvedOnly?: boolean;
    }): Promise<({
        user: {
            id: string;
            email: string;
            name: string;
            isVerified: boolean;
        };
        reviews: {
            rating: number;
        }[];
    } & {
        id: string;
        bio: string | null;
        createdAt: Date;
        updatedAt: Date;
        headline: string | null;
        hourlyRate: Prisma.Decimal | null;
        skills: string;
        languages: string;
        experience: string;
        certifications: string;
        videoUrl: string | null;
        rating: number;
        reviewCount: number;
        isApproved: boolean;
        userId: string;
    })[]>;
    findOne(id: string, currentUserId?: string): Promise<{
        isFavorited: boolean;
        user: {
            id: string;
            email: string;
            name: string;
            isVerified: boolean;
        };
        reviews: ({
            student: {
                id: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            rating: number;
            content: string;
            studentId: string;
            tutorProfileId: string;
        })[];
        courses: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            type: string;
            tutorId: string;
            title: string;
            description: string;
            price: Prisma.Decimal;
            isPublished: boolean;
            imageUrl: string | null;
        }[];
        id: string;
        bio: string | null;
        createdAt: Date;
        updatedAt: Date;
        headline: string | null;
        hourlyRate: Prisma.Decimal | null;
        skills: string;
        languages: string;
        experience: string;
        certifications: string;
        videoUrl: string | null;
        rating: number;
        reviewCount: number;
        isApproved: boolean;
        userId: string;
    }>;
    findOneByUserId(userId: string): Promise<{
        user: {
            id: string;
            email: string;
            name: string;
        };
        availabilities: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            tutorProfileId: string;
            dayOfWeek: number;
            slots: string;
        }[];
    } & {
        id: string;
        bio: string | null;
        createdAt: Date;
        updatedAt: Date;
        headline: string | null;
        hourlyRate: Prisma.Decimal | null;
        skills: string;
        languages: string;
        experience: string;
        certifications: string;
        videoUrl: string | null;
        rating: number;
        reviewCount: number;
        isApproved: boolean;
        userId: string;
    }>;
    updateProfile(userId: string, data: UpdateProfileDto): Promise<{
        id: string;
        bio: string | null;
        createdAt: Date;
        updatedAt: Date;
        headline: string | null;
        hourlyRate: Prisma.Decimal | null;
        skills: string;
        languages: string;
        experience: string;
        certifications: string;
        videoUrl: string | null;
        rating: number;
        reviewCount: number;
        isApproved: boolean;
        userId: string;
    }>;
    addReview(studentId: string, tutorProfileId: string, data: CreateReviewDto): Promise<{
        student: {
            name: string;
        };
    } & {
        id: string;
        createdAt: Date;
        rating: number;
        content: string;
        studentId: string;
        tutorProfileId: string;
    }>;
    toggleFavorite(studentId: string, tutorProfileId: string): Promise<{
        favorited: boolean;
    }>;
    getFavorites(studentId: string): Promise<({
        tutorProfile: {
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
            hourlyRate: Prisma.Decimal | null;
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
        studentId: string;
        tutorProfileId: string;
    })[]>;
    verifyTutor(id: string, isApproved: boolean): Promise<{
        id: string;
        bio: string | null;
        createdAt: Date;
        updatedAt: Date;
        headline: string | null;
        hourlyRate: Prisma.Decimal | null;
        skills: string;
        languages: string;
        experience: string;
        certifications: string;
        videoUrl: string | null;
        rating: number;
        reviewCount: number;
        isApproved: boolean;
        userId: string;
    }>;
}
