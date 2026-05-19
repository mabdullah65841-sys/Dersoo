import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  CreateCourseDto,
  UpdateCourseDto,
  CreateChapterDto,
  CreateLessonDto,
  UpdateChapterDto,
  UpdateLessonDto,
  CreateResourceDto,
  CreateQuizDto,
  CreateAssignmentDto,
} from '../dto/create-course.dto';
import { randomUUID } from 'crypto';

@Injectable()
export class CoursesService {
  constructor(private prisma: PrismaService) {}

  // 1. Create a course
  async createCourse(tutorUserId: string, dto: CreateCourseDto) {
    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile) {
      throw new ForbiddenException('Only registered and verified instructors can create courses.');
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

  // 2. Find all courses
  async findAll(tutorId?: string, publishedOnly = false, search?: string) {
    const where: any = {};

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

  // 3. Find single course details
  async findOne(id: string) {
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
      throw new NotFoundException('Course profile not found.');
    }

    return course;
  }

  // 4. Update a course
  async updateCourse(id: string, tutorUserId: string, dto: UpdateCourseDto) {
    const course = await this.findOne(id);
    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    return this.prisma.course.update({
      where: { id },
      data: dto,
    });
  }

  // 5. Delete a course
  async deleteCourse(id: string, tutorUserId: string) {
    const course = await this.findOne(id);
    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    await this.prisma.course.delete({ where: { id } });
    return { success: true, message: 'Course deleted successfully.' };
  }

  // 6. Create chapter
  async createChapter(courseId: string, tutorUserId: string, dto: CreateChapterDto) {
    const course = await this.findOne(courseId);
    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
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

  // 7. Create lesson
  async createLesson(chapterId: string, tutorUserId: string, dto: CreateLessonDto) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { course: true },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || chapter.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own the parent course.');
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

  // 8. Enroll student in a course
  async enrollStudent(courseId: string, studentUserId: string) {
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

  // 9. Get student enrollments
  async getStudentEnrollments(studentUserId: string) {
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

  // 10. Toggle lesson completion progress & auto-issue certificate
  async toggleLessonProgress(lessonId: string, studentUserId: string, completed: boolean) {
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
      throw new NotFoundException('Lesson profile not found.');
    }

    const course = lesson.chapter.course;

    // Verify enrollment
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: studentUserId,
          courseId: course.id,
        },
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('You must enroll in this course first.');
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
    } else {
      await this.prisma.lessonProgress.deleteMany({
        where: {
          studentId: studentUserId,
          lessonId,
        },
      });
    }

    // Get all lessons of the course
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

    // Generate certificate if completed and wasn't done before
    let earnedCertificate = null;
    if (isFullyCompleted && !enrollment.completed) {
      const credentialId = `CERT-${randomUUID().split('-')[0].toUpperCase()}`;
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

  // 11. Submit Quiz Answers
  async submitQuiz(quizId: string, studentUserId: string, userAnswers: number[]) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found.');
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

  // 12. Submit Assignment
  async submitAssignment(assignmentId: string, studentUserId: string, submissionText: string, fileUrl?: string) {
    const assignment = await this.prisma.assignment.findUnique({
      where: { id: assignmentId },
    });

    if (!assignment) {
      throw new NotFoundException('Assignment profile not found.');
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

  // 13. Grade assignment (Tutor action)
  async gradeAssignment(submissionId: string, tutorUserId: string, score: number, feedback?: string) {
    const submission = await this.prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          include: { course: true },
        },
      },
    });

    if (!submission) {
      throw new NotFoundException('Assignment submission not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || submission.assignment.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own the parent course of this assignment.');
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

  // 14. Get My Certificates
  async getMyCertificates(studentUserId: string) {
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

  // 15. Verify public certificate
  async verifyCertificate(credentialId: string) {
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
      throw new NotFoundException('Invalid credential ID. No certificate found.');
    }

    return cert;
  }

  // 16. Update chapter
  async updateChapter(chapterId: string, tutorUserId: string, dto: UpdateChapterDto) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { course: true },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter module not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || chapter.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    return this.prisma.chapter.update({
      where: { id: chapterId },
      data: dto,
    });
  }

  // 17. Delete chapter
  async deleteChapter(chapterId: string, tutorUserId: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: chapterId },
      include: { course: true },
    });

    if (!chapter) {
      throw new NotFoundException('Chapter module not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || chapter.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    await this.prisma.chapter.delete({
      where: { id: chapterId },
    });

    return { success: true, message: 'Chapter deleted successfully.' };
  }

  // 18. Update lesson
  async updateLesson(lessonId: string, tutorUserId: string, dto: UpdateLessonDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: { course: true },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson resource not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || lesson.chapter.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    return this.prisma.lesson.update({
      where: { id: lessonId },
      data: dto,
    });
  }

  // 19. Delete lesson
  async deleteLesson(lessonId: string, tutorUserId: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: { course: true },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson resource not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || lesson.chapter.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    await this.prisma.lesson.delete({
      where: { id: lessonId },
    });

    return { success: true, message: 'Lesson deleted successfully.' };
  }

  // 20. Add Resource to Lesson
  async createResource(lessonId: string, tutorUserId: string, dto: CreateResourceDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: { course: true },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || lesson.chapter.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own the parent course.');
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

  // 21. Delete Resource
  async deleteResource(resourceId: string, tutorUserId: string) {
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
      throw new NotFoundException('Resource file not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || resource.lesson.chapter.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    await this.prisma.resource.delete({
      where: { id: resourceId },
    });

    return { success: true, message: 'Resource deleted successfully.' };
  }

  // 22. Add Quiz to Course
  async createQuiz(courseId: string, tutorUserId: string, dto: CreateQuizDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course profile not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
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

  // 23. Delete Quiz
  async deleteQuiz(quizId: string, tutorUserId: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { course: true },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz profile not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || quiz.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    await this.prisma.quiz.delete({
      where: { id: quizId },
    });

    return { success: true, message: 'Quiz deleted successfully.' };
  }

  // 24. Add Assignment to Course
  async createAssignment(courseId: string, tutorUserId: string, dto: CreateAssignmentDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new NotFoundException('Course profile not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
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

  // 25. Delete Assignment
  async deleteAssignment(assignmentId: string, tutorUserId: string) {
    const assignment = await this.prisma.assignment.findUnique({
      where: { id: assignmentId },
      include: { course: true },
    });

    if (!assignment) {
      throw new NotFoundException('Assignment profile not found.');
    }

    const tutorProfile = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutorProfile || assignment.course.tutorId !== tutorProfile.id) {
      throw new ForbiddenException('You do not own this course.');
    }

    await this.prisma.assignment.delete({
      where: { id: assignmentId },
    });

    return { success: true, message: 'Assignment deleted successfully.' };
  }
}
