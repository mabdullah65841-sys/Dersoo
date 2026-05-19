import { PrismaService } from '../../../prisma/prisma.service';
import { ChatGateway } from '../../../gateways/chat.gateway';
export declare class PaymentsService {
    private readonly prisma;
    private readonly chatGateway;
    private readonly logger;
    constructor(prisma: PrismaService, chatGateway: ChatGateway);
    createCoursePaymentIntent(courseId: string, userId: string): Promise<{
        transactionId: string;
        stripePaymentIntentId: string;
        clientSecret: string;
        amount: number;
        currency: string;
    }>;
    createBookingPaymentIntent(bookingId: string, userId: string): Promise<{
        transactionId: string;
        stripePaymentIntentId: string;
        clientSecret: string;
        amount: number;
        currency: string;
    }>;
    createSubscription(planType: string, userId: string): Promise<{
        subscriptionId: string;
        transactionId: string;
        stripeSubscriptionId: string;
        amount: any;
        status: string;
    }>;
    confirmPayment(stripePaymentIntentId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        type: string;
        courseId: string | null;
        status: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        currency: string;
        paymentMethod: string;
        stripePaymentIntentId: string | null;
        bookingId: string | null;
    }>;
    generateInvoice(transactionId: string, userId: string): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        invoiceNumber: string;
        pdfUrl: string | null;
        transactionId: string;
    }>;
    getTransactionHistory(userId: string): Promise<({
        course: {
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
        };
        booking: {
            tutor: {
                user: {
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
        invoice: {
            id: string;
            createdAt: Date;
            userId: string;
            invoiceNumber: string;
            pdfUrl: string | null;
            transactionId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        type: string;
        courseId: string | null;
        status: string;
        amount: import("@prisma/client/runtime/library").Decimal;
        currency: string;
        paymentMethod: string;
        stripePaymentIntentId: string | null;
        bookingId: string | null;
    })[]>;
    getInvoices(userId: string): Promise<({
        transaction: {
            course: {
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
            };
            booking: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                studentId: string;
                tutorId: string;
                status: string;
                startTime: Date;
                endTime: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            type: string;
            courseId: string | null;
            status: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            currency: string;
            paymentMethod: string;
            stripePaymentIntentId: string | null;
            bookingId: string | null;
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        invoiceNumber: string;
        pdfUrl: string | null;
        transactionId: string;
    })[]>;
    getTutorRevenueAnalytics(userId: string): Promise<{
        summary: {
            totalRevenue: number;
            totalCommissions: number;
            netEarnings: number;
            totalBookings: number;
        };
        monthlyRevenue: {
            month: string;
            revenue: number;
        }[];
        payouts: {
            id: string;
            amount: number;
            commission: number;
            netAmount: number;
            status: string;
            createdAt: Date;
        }[];
    }>;
}
