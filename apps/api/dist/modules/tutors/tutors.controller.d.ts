import { TutorsService } from './tutors.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtService } from '@nestjs/jwt';
export declare class TutorsController {
    private readonly tutorsService;
    private readonly jwtService;
    constructor(tutorsService: TutorsService, jwtService: JwtService);
    findAll(query?: string, skill?: string, minPrice?: string, maxPrice?: string, approvedOnly?: string): Promise<({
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
    })[]>;
    getFavorites(req: any): Promise<({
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
        studentId: string;
        tutorProfileId: string;
    })[]>;
    getMyProfile(req: any): Promise<{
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
    }>;
    updateMyProfile(req: any, updateProfileDto: UpdateProfileDto): Promise<{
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
    }>;
    findOne(id: string, req: any): Promise<{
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
            price: import("@prisma/client/runtime/library").Decimal;
            isPublished: boolean;
            imageUrl: string | null;
        }[];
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
    }>;
    addReview(id: string, req: any, createReviewDto: CreateReviewDto): Promise<{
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
    toggleFavorite(id: string, req: any): Promise<{
        favorited: boolean;
    }>;
    verifyTutor(id: string, isApproved: boolean): Promise<{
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
    }>;
}
