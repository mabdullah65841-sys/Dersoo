import { CoursesService } from './services/courses.service';
import { CreateCourseDto, UpdateCourseDto, CreateChapterDto, CreateLessonDto, UpdateChapterDto, UpdateLessonDto, CreateResourceDto, CreateQuizDto, CreateAssignmentDto } from './dto/create-course.dto';
export declare class CoursesController {
    private readonly coursesService;
    constructor(coursesService: CoursesService);
    findAll(tutorId?: string, publishedOnly?: string, search?: string): Promise<{
        success: boolean;
        data: ({
            tutor: {
                user: {
                    email: string;
                    name: string;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                bio: string | null;
                userId: string;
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
            };
            chapters: ({
                lessons: {
                    id: string;
                    title: string;
                    videoUrl: string | null;
                    sortOrder: number;
                    chapterId: string;
                    content: string | null;
                }[];
            } & {
                id: string;
                title: string;
                courseId: string;
                sortOrder: number;
            })[];
        } & {
            id: string;
            tutorId: string;
            title: string;
            description: string;
            price: import("@prisma/client/runtime/library").Decimal;
            isPublished: boolean;
            type: string;
            imageUrl: string | null;
            createdAt: Date;
            updatedAt: Date;
        })[];
    }>;
    getMyEnrollments(req: any): Promise<{
        success: boolean;
        data: ({
            course: {
                tutor: {
                    user: {
                        name: string;
                    };
                } & {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    bio: string | null;
                    userId: string;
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
                };
                chapters: ({
                    lessons: {
                        id: string;
                        title: string;
                        videoUrl: string | null;
                        sortOrder: number;
                        chapterId: string;
                        content: string | null;
                    }[];
                } & {
                    id: string;
                    title: string;
                    courseId: string;
                    sortOrder: number;
                })[];
            } & {
                id: string;
                tutorId: string;
                title: string;
                description: string;
                price: import("@prisma/client/runtime/library").Decimal;
                isPublished: boolean;
                type: string;
                imageUrl: string | null;
                createdAt: Date;
                updatedAt: Date;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            courseId: string;
            studentId: string;
            progress: number;
            completed: boolean;
        })[];
    }>;
    getMyCertificates(req: any): Promise<{
        success: boolean;
        data: ({
            course: {
                title: string;
                tutor: {
                    user: {
                        name: string;
                    };
                } & {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    bio: string | null;
                    userId: string;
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
                };
            };
        } & {
            id: string;
            courseId: string;
            studentId: string;
            credentialId: string;
            issuedAt: Date;
        })[];
    }>;
    verifyCertificate(credentialId: string): Promise<{
        success: boolean;
        data: {
            course: {
                title: string;
                tutor: {
                    user: {
                        name: string;
                    };
                } & {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    bio: string | null;
                    userId: string;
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
                };
            };
            student: {
                email: string;
                name: string;
            };
        } & {
            id: string;
            courseId: string;
            studentId: string;
            credentialId: string;
            issuedAt: Date;
        };
    }>;
    findOne(id: string): Promise<{
        success: boolean;
        data: {
            tutor: {
                user: {
                    email: string;
                    name: string;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                bio: string | null;
                userId: string;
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
            };
            chapters: ({
                lessons: ({
                    resources: {
                        id: string;
                        title: string;
                        lessonId: string;
                        fileUrl: string;
                        fileSize: string;
                    }[];
                } & {
                    id: string;
                    title: string;
                    videoUrl: string | null;
                    sortOrder: number;
                    chapterId: string;
                    content: string | null;
                })[];
            } & {
                id: string;
                title: string;
                courseId: string;
                sortOrder: number;
            })[];
            quizzes: ({
                questions: {
                    id: string;
                    quizId: string;
                    questionText: string;
                    options: string;
                    correctOptionIndex: number;
                }[];
            } & {
                id: string;
                title: string;
                description: string | null;
                courseId: string;
            })[];
            assignments: {
                id: string;
                title: string;
                description: string;
                courseId: string;
                instructions: string | null;
                maxScore: number;
            }[];
        } & {
            id: string;
            tutorId: string;
            title: string;
            description: string;
            price: import("@prisma/client/runtime/library").Decimal;
            isPublished: boolean;
            type: string;
            imageUrl: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    createCourse(req: any, dto: CreateCourseDto): Promise<{
        success: boolean;
        data: {
            tutor: {
                user: {
                    email: string;
                    name: string;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                bio: string | null;
                userId: string;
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
            };
        } & {
            id: string;
            tutorId: string;
            title: string;
            description: string;
            price: import("@prisma/client/runtime/library").Decimal;
            isPublished: boolean;
            type: string;
            imageUrl: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
        message: string;
    }>;
    updateCourse(id: string, req: any, dto: UpdateCourseDto): Promise<{
        success: boolean;
        data: {
            id: string;
            tutorId: string;
            title: string;
            description: string;
            price: import("@prisma/client/runtime/library").Decimal;
            isPublished: boolean;
            type: string;
            imageUrl: string | null;
            createdAt: Date;
            updatedAt: Date;
        };
        message: string;
    }>;
    deleteCourse(id: string, req: any): Promise<{
        success: boolean;
        message: string;
    }>;
    createChapter(courseId: string, req: any, dto: CreateChapterDto): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            courseId: string;
            sortOrder: number;
        };
        message: string;
    }>;
    createLesson(chapterId: string, req: any, dto: CreateLessonDto): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            videoUrl: string | null;
            sortOrder: number;
            chapterId: string;
            content: string | null;
        };
        message: string;
    }>;
    enrollStudent(courseId: string, req: any): Promise<{
        success: boolean;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            courseId: string;
            studentId: string;
            progress: number;
            completed: boolean;
        };
        message: string;
    }>;
    toggleLessonProgress(lessonId: string, req: any, body: {
        completed: boolean;
    }): Promise<{
        success: boolean;
        data: {
            enrollment: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                courseId: string;
                studentId: string;
                progress: number;
                completed: boolean;
            };
            certificate: any;
        };
        message: string;
    }>;
    submitQuiz(quizId: string, req: any, body: {
        answers: number[];
    }): Promise<{
        success: boolean;
        data: {
            submission: {
                id: string;
                createdAt: Date;
                studentId: string;
                quizId: string;
                score: number;
                passed: boolean;
            };
            correctCount: number;
            totalQuestions: number;
        };
        message: string;
    }>;
    submitAssignment(assignmentId: string, req: any, body: {
        submissionText: string;
        fileUrl?: string;
    }): Promise<{
        success: boolean;
        data: {
            id: string;
            createdAt: Date;
            studentId: string;
            fileUrl: string | null;
            score: number | null;
            submissionText: string;
            feedback: string | null;
            status: string;
            assignmentId: string;
        };
        message: string;
    }>;
    gradeAssignment(submissionId: string, req: any, body: {
        score: number;
        feedback?: string;
    }): Promise<{
        success: boolean;
        data: {
            id: string;
            createdAt: Date;
            studentId: string;
            fileUrl: string | null;
            score: number | null;
            submissionText: string;
            feedback: string | null;
            status: string;
            assignmentId: string;
        };
        message: string;
    }>;
    updateChapter(chapterId: string, req: any, dto: UpdateChapterDto): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            courseId: string;
            sortOrder: number;
        };
        message: string;
    }>;
    deleteChapter(chapterId: string, req: any): Promise<{
        success: boolean;
        data: {
            success: boolean;
            message: string;
        };
        message: string;
    }>;
    updateLesson(lessonId: string, req: any, dto: UpdateLessonDto): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            videoUrl: string | null;
            sortOrder: number;
            chapterId: string;
            content: string | null;
        };
        message: string;
    }>;
    deleteLesson(lessonId: string, req: any): Promise<{
        success: boolean;
        data: {
            success: boolean;
            message: string;
        };
        message: string;
    }>;
    createResource(lessonId: string, req: any, dto: CreateResourceDto): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            lessonId: string;
            fileUrl: string;
            fileSize: string;
        };
        message: string;
    }>;
    deleteResource(resourceId: string, req: any): Promise<{
        success: boolean;
        data: {
            success: boolean;
            message: string;
        };
        message: string;
    }>;
    createQuiz(courseId: string, req: any, dto: CreateQuizDto): Promise<{
        success: boolean;
        data: {
            questions: {
                id: string;
                quizId: string;
                questionText: string;
                options: string;
                correctOptionIndex: number;
            }[];
        } & {
            id: string;
            title: string;
            description: string | null;
            courseId: string;
        };
        message: string;
    }>;
    deleteQuiz(quizId: string, req: any): Promise<{
        success: boolean;
        data: {
            success: boolean;
            message: string;
        };
        message: string;
    }>;
    createAssignment(courseId: string, req: any, dto: CreateAssignmentDto): Promise<{
        success: boolean;
        data: {
            id: string;
            title: string;
            description: string;
            courseId: string;
            instructions: string | null;
            maxScore: number;
        };
        message: string;
    }>;
    deleteAssignment(assignmentId: string, req: any): Promise<{
        success: boolean;
        data: {
            success: boolean;
            message: string;
        };
        message: string;
    }>;
}
