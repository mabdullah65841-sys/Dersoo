import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';
import { ChatGateway } from '../../gateways/chat.gateway';
export declare class BookingsService {
    private prisma;
    private readonly chatGateway;
    constructor(prisma: PrismaService, chatGateway: ChatGateway);
    createBooking(studentId: string, dto: CreateBookingDto): Promise<{
        student: {
            id: string;
            name: string;
        };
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
    }>;
    getStudentBookings(studentId: string): Promise<({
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
    })[]>;
    getTutorBookings(tutorUserId: string): Promise<({
        student: {
            id: string;
            email: string;
            name: string;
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
    })[]>;
    updateBookingStatus(userId: string, bookingId: string, status: string, userRole: string): Promise<{
        student: {
            id: string;
            email: string;
            name: string;
        };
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
    }>;
    setAvailability(tutorUserId: string, dto: SetAvailabilityDto): Promise<any[]>;
    getTutorAvailability(tutorProfileId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tutorProfileId: string;
        dayOfWeek: number;
        slots: string;
    }[]>;
}
