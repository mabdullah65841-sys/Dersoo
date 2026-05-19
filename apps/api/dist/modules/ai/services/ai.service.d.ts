import { PrismaService } from '../../../prisma/prisma.service';
export declare class AiService {
    private readonly prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    chatWithTutor(userId: string, message: string, courseId?: string, history?: any[]): Promise<{
        message: string;
        timestamp: string;
        tokensUsed: number;
    }>;
    generateLearningPath(userId: string, targetCareer: string, currentSkillLevel?: string): Promise<{
        careerPath: string;
        recommendedLevel: string;
        estimatedCompletionTime: string;
        curriculum: {
            id: string;
            title: string;
            duration: string;
            skills: string[];
            topics: string[];
        }[];
        confidenceScore: number;
    }>;
    generatePracticeQuiz(userId: string, topic: string, level?: string, numQuestions?: number): Promise<{
        topic: string;
        level: string;
        questions: {
            id: string;
            questionText: string;
            options: string[];
            correctIndex: number;
            explanation: string;
        }[];
        generatedAt: string;
    }>;
    summarizeLesson(userId: string, lessonId: string): Promise<{
        lessonId: string;
        lessonTitle: string;
        courseTitle: string;
        summary: string;
        keyTakeaways: string[];
        suggestedExercise: string;
    }>;
    getPersonalizedRecommendations(userId: string): Promise<{
        id: string;
        title: string;
        description: string;
        price: import("@prisma/client/runtime/library").Decimal;
        tutorName: string;
        imageUrl: string;
        matchReason: string;
        matchPercentage: number;
    }[] | {
        id: string;
        title: string;
        description: string;
        price: string;
        tutorName: string;
        imageUrl: string;
        matchReason: string;
        matchPercentage: number;
    }[]>;
}
