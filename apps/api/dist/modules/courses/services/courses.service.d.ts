import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCourseDto, UpdateCourseDto, CreateChapterDto, CreateLessonDto, UpdateChapterDto, UpdateLessonDto, CreateResourceDto, CreateQuizDto, CreateAssignmentDto } from '../dto/create-course.dto';
export declare class CoursesService {
    private prisma;
    constructor(prisma: PrismaService);
    createCourse(tutorUserId: string, dto: CreateCourseDto): Promise<{
        tutor: {
            user: {
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            headline: string | null;
            bio: string | null;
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
        title: string;
        description: string;
        price: import("@prisma/client/runtime/library").Decimal;
        isPublished: boolean;
        type: string;
        imageUrl: string | null;
        createdAt: Date;
        updatedAt: Date;
        tutorId: string;
    }>;
    findAll(tutorId?: string, publishedOnly?: boolean, search?: string): Promise<({
        tutor: {
            user: {
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            headline: string | null;
            bio: string | null;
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
        title: string;
        description: string;
        price: import("@prisma/client/runtime/library").Decimal;
        isPublished: boolean;
        type: string;
        imageUrl: string | null;
        createdAt: Date;
        updatedAt: Date;
        tutorId: string;
    })[]>;
    findOne(id: string): Promise<{
        tutor: {
            user: {
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            headline: string | null;
            bio: string | null;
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
        title: string;
        description: string;
        price: import("@prisma/client/runtime/library").Decimal;
        isPublished: boolean;
        type: string;
        imageUrl: string | null;
        createdAt: Date;
        updatedAt: Date;
        tutorId: string;
    }>;
    updateCourse(id: string, tutorUserId: string, dto: UpdateCourseDto): Promise<{
        id: string;
        title: string;
        description: string;
        price: import("@prisma/client/runtime/library").Decimal;
        isPublished: boolean;
        type: string;
        imageUrl: string | null;
        createdAt: Date;
        updatedAt: Date;
        tutorId: string;
    }>;
    deleteCourse(id: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createChapter(courseId: string, tutorUserId: string, dto: CreateChapterDto): Promise<{
        id: string;
        title: string;
        courseId: string;
        sortOrder: number;
    }>;
    createLesson(chapterId: string, tutorUserId: string, dto: CreateLessonDto): Promise<{
        id: string;
        title: string;
        videoUrl: string | null;
        sortOrder: number;
        chapterId: string;
        content: string | null;
    }>;
    enrollStudent(courseId: string, studentUserId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        courseId: string;
        studentId: string;
        progress: number;
        completed: boolean;
    }>;
    getStudentEnrollments(studentUserId: string): Promise<({
        course: {
            tutor: {
                user: {
                    name: string;
                };
            } & {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                headline: string | null;
                bio: string | null;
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
            title: string;
            description: string;
            price: import("@prisma/client/runtime/library").Decimal;
            isPublished: boolean;
            type: string;
            imageUrl: string | null;
            createdAt: Date;
            updatedAt: Date;
            tutorId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        courseId: string;
        studentId: string;
        progress: number;
        completed: boolean;
    })[]>;
    toggleLessonProgress(lessonId: string, studentUserId: string, completed: boolean): Promise<{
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
    }>;
    submitQuiz(quizId: string, studentUserId: string, userAnswers: number[]): Promise<{
        submission: {
            id: string;
            createdAt: Date;
            quizId: string;
            studentId: string;
            score: number;
            passed: boolean;
        };
        correctCount: number;
        totalQuestions: number;
    }>;
    submitAssignment(assignmentId: string, studentUserId: string, submissionText: string, fileUrl?: string): Promise<{
        id: string;
        createdAt: Date;
        fileUrl: string | null;
        studentId: string;
        score: number | null;
        submissionText: string;
        feedback: string | null;
        status: string;
        assignmentId: string;
    }>;
    gradeAssignment(submissionId: string, tutorUserId: string, score: number, feedback?: string): Promise<{
        id: string;
        createdAt: Date;
        fileUrl: string | null;
        studentId: string;
        score: number | null;
        submissionText: string;
        feedback: string | null;
        status: string;
        assignmentId: string;
    }>;
    getMyCertificates(studentUserId: string): Promise<({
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
                userId: string;
                headline: string | null;
                bio: string | null;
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
    })[]>;
    verifyCertificate(credentialId: string): Promise<{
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
                userId: string;
                headline: string | null;
                bio: string | null;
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
            name: string;
            email: string;
        };
    } & {
        id: string;
        courseId: string;
        studentId: string;
        credentialId: string;
        issuedAt: Date;
    }>;
    updateChapter(chapterId: string, tutorUserId: string, dto: UpdateChapterDto): Promise<{
        id: string;
        title: string;
        courseId: string;
        sortOrder: number;
    }>;
    deleteChapter(chapterId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    updateLesson(lessonId: string, tutorUserId: string, dto: UpdateLessonDto): Promise<{
        id: string;
        title: string;
        videoUrl: string | null;
        sortOrder: number;
        chapterId: string;
        content: string | null;
    }>;
    deleteLesson(lessonId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createResource(lessonId: string, tutorUserId: string, dto: CreateResourceDto): Promise<{
        id: string;
        title: string;
        lessonId: string;
        fileUrl: string;
        fileSize: string;
    }>;
    deleteResource(resourceId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createQuiz(courseId: string, tutorUserId: string, dto: CreateQuizDto): Promise<{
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
    }>;
    deleteQuiz(quizId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createAssignment(courseId: string, tutorUserId: string, dto: CreateAssignmentDto): Promise<{
        id: string;
        title: string;
        description: string;
        courseId: string;
        instructions: string | null;
        maxScore: number;
    }>;
    deleteAssignment(assignmentId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
