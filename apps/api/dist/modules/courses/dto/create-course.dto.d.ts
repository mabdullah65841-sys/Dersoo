export declare class CreateCourseDto {
    title: string;
    description: string;
    price: number;
    type?: string;
    imageUrl?: string;
}
export declare class UpdateCourseDto {
    title?: string;
    description?: string;
    price?: number;
    type?: string;
    imageUrl?: string;
}
export declare class CreateChapterDto {
    title: string;
    sortOrder?: number;
}
export declare class CreateLessonDto {
    title: string;
    videoUrl?: string;
    content?: string;
    sortOrder?: number;
}
export declare class UpdateChapterDto {
    title?: string;
    sortOrder?: number;
}
export declare class UpdateLessonDto {
    title?: string;
    videoUrl?: string;
    content?: string;
    sortOrder?: number;
}
export declare class CreateResourceDto {
    title: string;
    fileUrl: string;
    fileSize?: string;
}
export declare class CreateQuizQuestionDto {
    questionText: string;
    options: string;
    correctOptionIndex: number;
}
export declare class CreateQuizDto {
    title: string;
    description?: string;
    questions?: CreateQuizQuestionDto[];
}
export declare class CreateAssignmentDto {
    title: string;
    description: string;
    instructions?: string;
    maxScore?: number;
}
