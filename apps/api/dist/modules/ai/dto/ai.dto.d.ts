export declare class ChatRequestDto {
    message: string;
    courseId?: string;
    history?: Array<{
        role: 'user' | 'assistant';
        content: string;
    }>;
}
export declare class GenerateLearningPathDto {
    targetCareer: string;
    currentSkillLevel?: string;
}
export declare class GenerateQuizDto {
    topic: string;
    level?: string;
    numQuestions?: number;
}
export declare class SummarizeLessonDto {
    lessonId: string;
}
