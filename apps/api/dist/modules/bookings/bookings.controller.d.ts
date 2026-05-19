import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';
export declare class BookingsController {
    private readonly bookingsService;
    constructor(bookingsService: BookingsService);
    createBooking(req: any, createBookingDto: CreateBookingDto): Promise<{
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
    getStudentBookings(req: any): Promise<({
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
    getTutorBookings(req: any): Promise<({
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
    updateBookingStatus(req: any, id: string, status: string): Promise<{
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
    setAvailability(req: any, setAvailabilityDto: SetAvailabilityDto): Promise<any[]>;
    getTutorAvailability(tutorProfileId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        tutorProfileId: string;
        dayOfWeek: number;
        slots: string;
    }[]>;
}
