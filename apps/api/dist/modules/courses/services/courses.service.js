"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const crypto_1 = require("crypto");
let CoursesService = class CoursesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createCourse(tutorUserId, dto) {
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile) {
            throw new common_1.ForbiddenException('Only registered and verified instructors can create courses.');
        }
        return this.prisma.course.create({
            data: {
                tutorId: tutorProfile.id,
                title: dto.title,
                description: dto.description,
                price: dto.price,
                type: dto.type || 'RECORDED',
                imageUrl: dto.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=60',
                isPublished: false,
            },
            include: {
                tutor: {
                    include: {
                        user: {
                            select: { name: true, email: true },
                        },
                    },
                },
            },
        });
    }
    async findAll(tutorId, publishedOnly = false, search) {
        const where = {};
        if (tutorId) {
            where.tutorId = tutorId;
        }
        if (publishedOnly) {
            where.isPublished = true;
        }
        if (search) {
            where.OR = [
                { title: { contains: search } },
                { description: { contains: search } },
            ];
        }
        return this.prisma.course.findMany({
            where,
            include: {
                tutor: {
                    include: {
                        user: {
                            select: { name: true, email: true },
                        },
                    },
                },
                chapters: {
                    include: {
                        lessons: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        const course = await this.prisma.course.findUnique({
            where: { id },
            include: {
                tutor: {
                    include: {
                        user: {
                            select: { name: true, email: true },
                        },
                    },
                },
                chapters: {
                    orderBy: { sortOrder: 'asc' },
                    include: {
                        lessons: {
                            orderBy: { sortOrder: 'asc' },
                            include: {
                                resources: true,
                            },
                        },
                    },
                },
                quizzes: {
                    include: {
                        questions: true,
                    },
                },
                assignments: true,
            },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course profile not found.');
        }
        return course;
    }
    async updateCourse(id, tutorUserId, dto) {
        const course = await this.findOne(id);
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        return this.prisma.course.update({
            where: { id },
            data: dto,
        });
    }
    async deleteCourse(id, tutorUserId) {
        const course = await this.findOne(id);
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        await this.prisma.course.delete({ where: { id } });
        return { success: true, message: 'Course deleted successfully.' };
    }
    async createChapter(courseId, tutorUserId, dto) {
        const course = await this.findOne(courseId);
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        let sortOrder = dto.sortOrder;
        if (sortOrder === undefined) {
            const existingChapters = await this.prisma.chapter.count({
                where: { courseId },
            });
            sortOrder = existingChapters + 1;
        }
        return this.prisma.chapter.create({
            data: {
                courseId,
                title: dto.title,
                sortOrder,
            },
        });
    }
    async createLesson(chapterId, tutorUserId, dto) {
        const chapter = await this.prisma.chapter.findUnique({
            where: { id: chapterId },
            include: { course: true },
        });
        if (!chapter) {
            throw new common_1.NotFoundException('Chapter not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || chapter.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own the parent course.');
        }
        let sortOrder = dto.sortOrder;
        if (sortOrder === undefined) {
            const existingLessons = await this.prisma.lesson.count({
                where: { chapterId },
            });
            sortOrder = existingLessons + 1;
        }
        return this.prisma.lesson.create({
            data: {
                chapterId,
                title: dto.title,
                videoUrl: dto.videoUrl || null,
                content: dto.content || null,
                sortOrder,
            },
        });
    }
    async enrollStudent(courseId, studentUserId) {
        const existingEnrollment = await this.prisma.enrollment.findUnique({
            where: {
                studentId_courseId: {
                    studentId: studentUserId,
                    courseId,
                },
            },
        });
        if (existingEnrollment) {
            return existingEnrollment;
        }
        return this.prisma.enrollment.create({
            data: {
                studentId: studentUserId,
                courseId,
                progress: 0.0,
                completed: false,
            },
        });
    }
    async getStudentEnrollments(studentUserId) {
        return this.prisma.enrollment.findMany({
            where: { studentId: studentUserId },
            include: {
                course: {
                    include: {
                        tutor: {
                            include: {
                                user: {
                                    select: { name: true },
                                },
                            },
                        },
                        chapters: {
                            include: {
                                lessons: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async toggleLessonProgress(lessonId, studentUserId, completed) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId },
            include: {
                chapter: {
                    include: {
                        course: {
                            include: {
                                chapters: {
                                    include: {
                                        lessons: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson profile not found.');
        }
        const course = lesson.chapter.course;
        const enrollment = await this.prisma.enrollment.findUnique({
            where: {
                studentId_courseId: {
                    studentId: studentUserId,
                    courseId: course.id,
                },
            },
        });
        if (!enrollment) {
            throw new common_1.ForbiddenException('You must enroll in this course first.');
        }
        if (completed) {
            await this.prisma.lessonProgress.upsert({
                where: {
                    studentId_lessonId: {
                        studentId: studentUserId,
                        lessonId,
                    },
                },
                create: {
                    studentId: studentUserId,
                    lessonId,
                },
                update: {},
            });
        }
        else {
            await this.prisma.lessonProgress.deleteMany({
                where: {
                    studentId: studentUserId,
                    lessonId,
                },
            });
        }
        const allLessonIds = course.chapters.flatMap((c) => c.lessons.map((l) => l.id));
        const totalLessons = allLessonIds.length;
        let progress = 0;
        let isFullyCompleted = false;
        if (totalLessons > 0) {
            const completedCount = await this.prisma.lessonProgress.count({
                where: {
                    studentId: studentUserId,
                    lessonId: { in: allLessonIds },
                },
            });
            progress = Math.min(Math.round((completedCount / totalLessons) * 100), 100);
            isFullyCompleted = progress === 100;
        }
        const updatedEnrollment = await this.prisma.enrollment.update({
            where: { id: enrollment.id },
            data: {
                progress,
                completed: isFullyCompleted,
            },
        });
        let earnedCertificate = null;
        if (isFullyCompleted && !enrollment.completed) {
            const credentialId = `CERT-${(0, crypto_1.randomUUID)().split('-')[0].toUpperCase()}`;
            earnedCertificate = await this.prisma.certificate.create({
                data: {
                    studentId: studentUserId,
                    courseId: course.id,
                    credentialId,
                },
            });
        }
        return {
            enrollment: updatedEnrollment,
            certificate: earnedCertificate,
        };
    }
    async submitQuiz(quizId, studentUserId, userAnswers) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: { questions: true },
        });
        if (!quiz) {
            throw new common_1.NotFoundException('Quiz not found.');
        }
        let correctCount = 0;
        quiz.questions.forEach((q, idx) => {
            if (userAnswers[idx] === q.correctOptionIndex) {
                correctCount++;
            }
        });
        const totalQuestions = quiz.questions.length;
        const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 100;
        const passed = score >= 70;
        const submission = await this.prisma.quizSubmission.create({
            data: {
                studentId: studentUserId,
                quizId,
                score,
                passed,
            },
        });
        return {
            submission,
            correctCount,
            totalQuestions,
        };
    }
    async submitAssignment(assignmentId, studentUserId, submissionText, fileUrl) {
        const assignment = await this.prisma.assignment.findUnique({
            where: { id: assignmentId },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Assignment profile not found.');
        }
        return this.prisma.assignmentSubmission.create({
            data: {
                assignmentId,
                studentId: studentUserId,
                submissionText,
                fileUrl: fileUrl || null,
                status: 'SUBMITTED',
            },
        });
    }
    async gradeAssignment(submissionId, tutorUserId, score, feedback) {
        const submission = await this.prisma.assignmentSubmission.findUnique({
            where: { id: submissionId },
            include: {
                assignment: {
                    include: { course: true },
                },
            },
        });
        if (!submission) {
            throw new common_1.NotFoundException('Assignment submission not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || submission.assignment.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own the parent course of this assignment.');
        }
        return this.prisma.assignmentSubmission.update({
            where: { id: submissionId },
            data: {
                score,
                feedback: feedback || null,
                status: 'GRADED',
            },
        });
    }
    async getMyCertificates(studentUserId) {
        return this.prisma.certificate.findMany({
            where: { studentId: studentUserId },
            include: {
                course: {
                    select: {
                        title: true,
                        tutor: {
                            include: {
                                user: { select: { name: true } },
                            },
                        },
                    },
                },
            },
        });
    }
    async verifyCertificate(credentialId) {
        const cert = await this.prisma.certificate.findUnique({
            where: { credentialId },
            include: {
                student: {
                    select: { name: true, email: true },
                },
                course: {
                    select: {
                        title: true,
                        tutor: {
                            include: {
                                user: { select: { name: true } },
                            },
                        },
                    },
                },
            },
        });
        if (!cert) {
            throw new common_1.NotFoundException('Invalid credential ID. No certificate found.');
        }
        return cert;
    }
    async updateChapter(chapterId, tutorUserId, dto) {
        const chapter = await this.prisma.chapter.findUnique({
            where: { id: chapterId },
            include: { course: true },
        });
        if (!chapter) {
            throw new common_1.NotFoundException('Chapter module not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || chapter.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        return this.prisma.chapter.update({
            where: { id: chapterId },
            data: dto,
        });
    }
    async deleteChapter(chapterId, tutorUserId) {
        const chapter = await this.prisma.chapter.findUnique({
            where: { id: chapterId },
            include: { course: true },
        });
        if (!chapter) {
            throw new common_1.NotFoundException('Chapter module not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || chapter.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        await this.prisma.chapter.delete({
            where: { id: chapterId },
        });
        return { success: true, message: 'Chapter deleted successfully.' };
    }
    async updateLesson(lessonId, tutorUserId, dto) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId },
            include: {
                chapter: {
                    include: { course: true },
                },
            },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson resource not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || lesson.chapter.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        return this.prisma.lesson.update({
            where: { id: lessonId },
            data: dto,
        });
    }
    async deleteLesson(lessonId, tutorUserId) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId },
            include: {
                chapter: {
                    include: { course: true },
                },
            },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson resource not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || lesson.chapter.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        await this.prisma.lesson.delete({
            where: { id: lessonId },
        });
        return { success: true, message: 'Lesson deleted successfully.' };
    }
    async createResource(lessonId, tutorUserId, dto) {
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId },
            include: {
                chapter: {
                    include: { course: true },
                },
            },
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || lesson.chapter.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own the parent course.');
        }
        return this.prisma.resource.create({
            data: {
                lessonId,
                title: dto.title,
                fileUrl: dto.fileUrl,
                fileSize: dto.fileSize || '0KB',
            },
        });
    }
    async deleteResource(resourceId, tutorUserId) {
        const resource = await this.prisma.resource.findUnique({
            where: { id: resourceId },
            include: {
                lesson: {
                    include: {
                        chapter: {
                            include: { course: true },
                        },
                    },
                },
            },
        });
        if (!resource) {
            throw new common_1.NotFoundException('Resource file not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || resource.lesson.chapter.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        await this.prisma.resource.delete({
            where: { id: resourceId },
        });
        return { success: true, message: 'Resource deleted successfully.' };
    }
    async createQuiz(courseId, tutorUserId, dto) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course profile not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        return this.prisma.quiz.create({
            data: {
                courseId,
                title: dto.title,
                description: dto.description || null,
                questions: dto.questions && dto.questions.length > 0 ? {
                    create: dto.questions.map((q) => ({
                        questionText: q.questionText,
                        options: q.options,
                        correctOptionIndex: q.correctOptionIndex,
                    })),
                } : undefined,
            },
            include: {
                questions: true,
            },
        });
    }
    async deleteQuiz(quizId, tutorUserId) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id: quizId },
            include: { course: true },
        });
        if (!quiz) {
            throw new common_1.NotFoundException('Quiz profile not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || quiz.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        await this.prisma.quiz.delete({
            where: { id: quizId },
        });
        return { success: true, message: 'Quiz deleted successfully.' };
    }
    async createAssignment(courseId, tutorUserId, dto) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course profile not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        return this.prisma.assignment.create({
            data: {
                courseId,
                title: dto.title,
                description: dto.description,
                instructions: dto.instructions || null,
                maxScore: dto.maxScore || 100,
            },
        });
    }
    async deleteAssignment(assignmentId, tutorUserId) {
        const assignment = await this.prisma.assignment.findUnique({
            where: { id: assignmentId },
            include: { course: true },
        });
        if (!assignment) {
            throw new common_1.NotFoundException('Assignment profile not found.');
        }
        const tutorProfile = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutorProfile || assignment.course.tutorId !== tutorProfile.id) {
            throw new common_1.ForbiddenException('You do not own this course.');
        }
        await this.prisma.assignment.delete({
            where: { id: assignmentId },
        });
        return { success: true, message: 'Assignment deleted successfully.' };
    }
};
exports.CoursesService = CoursesService;
exports.CoursesService = CoursesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CoursesService);
//# sourceMappingURL=courses.service.js.map