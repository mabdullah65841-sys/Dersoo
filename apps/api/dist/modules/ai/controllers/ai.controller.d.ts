import { AiService } from '../services/ai.service';
import { ChatRequestDto, GenerateLearningPathDto, GenerateQuizDto, SummarizeLessonDto } from '../dto/ai.dto';
export declare class AiController {
    private readonly aiService;
    constructor(aiService: AiService);
    chatWithTutor(req: any, body: ChatRequestDto): Promise<{
        message: string;
        timestamp: string;
        tokensUsed: number;
    }>;
    generateLearningPath(req: any, body: GenerateLearningPathDto): Promise<{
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
    generatePracticeQuiz(req: any, body: GenerateQuizDto): Promise<{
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
    summarizeLesson(req: any, body: SummarizeLessonDto): Promise<{
        lessonId: string;
        lessonTitle: string;
        courseTitle: string;
        summary: string;
        keyTakeaways: string[];
        suggestedExercise: string;
    }>;
    getRecommendations(req: any): Promise<{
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
