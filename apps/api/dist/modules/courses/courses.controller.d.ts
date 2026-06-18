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
            chapters: ({
                lessons: {
                    id: string;
                    videoUrl: string | null;
                    content: string | null;
                    title: string;
                    sortOrder: number;
                    chapterId: string;
                }[];
            } & {
                id: string;
                title: string;
                sortOrder: number;
                courseId: string;
            })[];
        } & {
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
                chapters: ({
                    lessons: {
                        id: string;
                        videoUrl: string | null;
                        content: string | null;
                        title: string;
                        sortOrder: number;
                        chapterId: string;
                    }[];
                } & {
                    id: string;
                    title: string;
                    sortOrder: number;
                    courseId: string;
                })[];
            } & {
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
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            studentId: string;
            courseId: string;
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
            };
        } & {
            id: string;
            studentId: string;
            courseId: string;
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
            };
            student: {
                email: string;
                name: string;
            };
        } & {
            id: string;
            studentId: string;
            courseId: string;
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
            chapters: ({
                lessons: ({
                    resources: {
                        id: string;
                        title: string;
                        fileUrl: string;
                        fileSize: string;
                        lessonId: string;
                    }[];
                } & {
                    id: string;
                    videoUrl: string | null;
                    content: string | null;
                    title: string;
                    sortOrder: number;
                    chapterId: string;
                })[];
            } & {
                id: string;
                title: string;
                sortOrder: number;
                courseId: string;
            })[];
            quizzes: ({
                questions: {
                    id: string;
                    questionText: string;
                    options: string;
                    correctOptionIndex: number;
                    quizId: string;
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
                instructions: string | null;
                maxScore: number;
                courseId: string;
            }[];
        } & {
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
            type: string;
            tutorId: string;
            title: string;
            description: string;
            price: import("@prisma/client/runtime/library").Decimal;
            isPublished: boolean;
            imageUrl: string | null;
        };
        message: string;
    }>;
    updateCourse(id: string, req: any, dto: UpdateCourseDto): Promise<{
        success: boolean;
        data: {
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
            sortOrder: number;
            courseId: string;
        };
        message: string;
    }>;
    createLesson(chapterId: string, req: any, dto: CreateLessonDto): Promise<{
        success: boolean;
        data: {
            id: string;
            videoUrl: string | null;
            content: string | null;
            title: string;
            sortOrder: number;
            chapterId: string;
        };
        message: string;
    }>;
    enrollStudent(courseId: string, req: any): Promise<{
        success: boolean;
        data: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            studentId: string;
            courseId: string;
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
                studentId: string;
                courseId: string;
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
            sortOrder: number;
            courseId: string;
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
            videoUrl: string | null;
            content: string | null;
            title: string;
            sortOrder: number;
            chapterId: string;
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
            fileUrl: string;
            fileSize: string;
            lessonId: string;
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
                questionText: string;
                options: string;
                correctOptionIndex: number;
                quizId: string;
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
            instructions: string | null;
            maxScore: number;
            courseId: string;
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
