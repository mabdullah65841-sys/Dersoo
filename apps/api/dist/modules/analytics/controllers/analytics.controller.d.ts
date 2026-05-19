import { AnalyticsService } from '../services/analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getStudentAnalytics(req: any): Promise<{
        overview: {
            enrolledCourses: number;
            completedCourses: number;
            averageProgress: number;
            completedLessons: number;
            quizzesTaken: number;
            averageQuizScore: number;
            certificatesEarned: number;
        };
        monthlyStudyHours: {
            month: string;
            hours: number;
        }[];
        milestones: any[];
    }>;
    getTutorAnalytics(req: any): Promise<{
        overview: {
            grossRevenue: number;
            platformCommission: number;
            netEarnings: number;
            totalCourses: number;
            totalEnrollments: number;
            totalBookings: number;
            activeBookings: number;
            averageRating: number;
        };
        courses: {
            id: string;
            title: string;
            price: number;
            type: string;
            enrollments: number;
            isPublished: boolean;
            earnings: number;
        }[];
        payouts: {
            id: string;
            amount: number;
            netAmount: number;
            commission: number;
            status: string;
            createdAt: Date;
        }[];
        monthlyRevenue: {
            month: string;
            gross: number;
            net: number;
        }[];
    }>;
    getAdminAnalytics(): Promise<{
        overview: {
            totalUsers: number;
            studentsCount: number;
            tutorsCount: number;
            adminsCount: number;
            totalVolume: number;
            platformRevenue: number;
            totalCourses: number;
            publishedCourses: number;
            totalEnrollments: number;
            totalBookings: number;
            completedBookings: number;
            tutorsAwaitingApproval: number;
        };
        monthlyMetrics: {
            month: string;
            volume: number;
            revenue: number;
        }[];
        systemMetrics: {
            databaseHealth: string;
            redisConnected: boolean;
            websocketConnections: number;
            payoutSuccessRate: string;
            uptime: string;
        };
    }>;
}
