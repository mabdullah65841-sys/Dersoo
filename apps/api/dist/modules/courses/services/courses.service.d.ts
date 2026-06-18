import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCourseDto, UpdateCourseDto, CreateChapterDto, CreateLessonDto, UpdateChapterDto, UpdateLessonDto, CreateResourceDto, CreateQuizDto, CreateAssignmentDto } from '../dto/create-course.dto';
export declare class CoursesService {
    private prisma;
    constructor(prisma: PrismaService);
    createCourse(tutorUserId: string, dto: CreateCourseDto): Promise<{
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
    }>;
    findAll(tutorId?: string, publishedOnly?: boolean, search?: string): Promise<({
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
    })[]>;
    findOne(id: string): Promise<{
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
    }>;
    updateCourse(id: string, tutorUserId: string, dto: UpdateCourseDto): Promise<{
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
    }>;
    deleteCourse(id: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createChapter(courseId: string, tutorUserId: string, dto: CreateChapterDto): Promise<{
        id: string;
        title: string;
        sortOrder: number;
        courseId: string;
    }>;
    createLesson(chapterId: string, tutorUserId: string, dto: CreateLessonDto): Promise<{
        id: string;
        videoUrl: string | null;
        content: string | null;
        title: string;
        sortOrder: number;
        chapterId: string;
    }>;
    enrollStudent(courseId: string, studentUserId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        studentId: string;
        courseId: string;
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
    })[]>;
    toggleLessonProgress(lessonId: string, studentUserId: string, completed: boolean): Promise<{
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
    }>;
    submitQuiz(quizId: string, studentUserId: string, userAnswers: number[]): Promise<{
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
    }>;
    submitAssignment(assignmentId: string, studentUserId: string, submissionText: string, fileUrl?: string): Promise<{
        id: string;
        createdAt: Date;
        studentId: string;
        fileUrl: string | null;
        score: number | null;
        submissionText: string;
        feedback: string | null;
        status: string;
        assignmentId: string;
    }>;
    gradeAssignment(submissionId: string, tutorUserId: string, score: number, feedback?: string): Promise<{
        id: string;
        createdAt: Date;
        studentId: string;
        fileUrl: string | null;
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
    }>;
    updateChapter(chapterId: string, tutorUserId: string, dto: UpdateChapterDto): Promise<{
        id: string;
        title: string;
        sortOrder: number;
        courseId: string;
    }>;
    deleteChapter(chapterId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    updateLesson(lessonId: string, tutorUserId: string, dto: UpdateLessonDto): Promise<{
        id: string;
        videoUrl: string | null;
        content: string | null;
        title: string;
        sortOrder: number;
        chapterId: string;
    }>;
    deleteLesson(lessonId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createResource(lessonId: string, tutorUserId: string, dto: CreateResourceDto): Promise<{
        id: string;
        title: string;
        fileUrl: string;
        fileSize: string;
        lessonId: string;
    }>;
    deleteResource(resourceId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createQuiz(courseId: string, tutorUserId: string, dto: CreateQuizDto): Promise<{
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
    }>;
    deleteQuiz(quizId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
    createAssignment(courseId: string, tutorUserId: string, dto: CreateAssignmentDto): Promise<{
        id: string;
        title: string;
        description: string;
        instructions: string | null;
        maxScore: number;
        courseId: string;
    }>;
    deleteAssignment(assignmentId: string, tutorUserId: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
