import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { CoursesService } from './services/courses.service';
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
} from './dto/create-course.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@dersoo/types';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  // 1. List Courses (Search, Filter)
  @Get()
  async findAll(
    @Query('tutorId') tutorId?: string,
    @Query('publishedOnly') publishedOnly?: string,
    @Query('search') search?: string,
  ) {
    const isPublishedOnly = publishedOnly !== 'false';
    const courses = await this.coursesService.findAll(tutorId, isPublishedOnly, search);
    return { success: true, data: courses };
  }

  // 2. Get Student's Enrolled Courses List
  @UseGuards(JwtAuthGuard)
  @Get('enrollments/my')
  async getMyEnrollments(@Req() req: any) {
    const enrollments = await this.coursesService.getStudentEnrollments(req.user.id);
    return { success: true, data: enrollments };
  }

  // 3. Get Student's Earned Certificates
  @UseGuards(JwtAuthGuard)
  @Get('certificates/my')
  async getMyCertificates(@Req() req: any) {
    const certificates = await this.coursesService.getMyCertificates(req.user.id);
    return { success: true, data: certificates };
  }

  // 4. Public Certificate Verification Endpoint (No authentication required!)
  @Get('certificates/verify/:credentialId')
  async verifyCertificate(@Param('credentialId') credentialId: string) {
    const verification = await this.coursesService.verifyCertificate(credentialId);
    return { success: true, data: verification };
  }

  // 5. Retrieve Course Profile Details
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const course = await this.coursesService.findOne(id);
    return { success: true, data: course };
  }

  // 6. Create Course Profile (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Post()
  async createCourse(@Req() req: any, @Body() dto: CreateCourseDto) {
    const course = await this.coursesService.createCourse(req.user.id, dto);
    return { success: true, data: course, message: 'Course created successfully.' };
  }

  // 7. Update Course Details (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Patch(':id')
  async updateCourse(
    @Param('id') id: string,
    @Req() req: any,
    @Body() dto: UpdateCourseDto,
  ) {
    const updated = await this.coursesService.updateCourse(id, req.user.id, dto);
    return { success: true, data: updated, message: 'Course updated successfully.' };
  }

  // 8. Delete Course (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Delete(':id')
  async deleteCourse(@Param('id') id: string, @Req() req: any) {
    const res = await this.coursesService.deleteCourse(id, req.user.id);
    return res;
  }

  // 9. Add Chapter to Course (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Post(':id/chapters')
  async createChapter(
    @Param('id') courseId: string,
    @Req() req: any,
    @Body() dto: CreateChapterDto,
  ) {
    const chapter = await this.coursesService.createChapter(courseId, req.user.id, dto);
    return { success: true, data: chapter, message: 'Chapter module created successfully.' };
  }

  // 10. Add Lesson to Chapter (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Post('chapters/:chapterId/lessons')
  async createLesson(
    @Param('chapterId') chapterId: string,
    @Req() req: any,
    @Body() dto: CreateLessonDto,
  ) {
    const lesson = await this.coursesService.createLesson(chapterId, req.user.id, dto);
    return { success: true, data: lesson, message: 'Lesson resource added successfully.' };
  }

  // 11. Student Enroll in Course (STUDENT role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @Post(':id/enroll')
  async enrollStudent(@Param('id') courseId: string, @Req() req: any) {
    const enrollment = await this.coursesService.enrollStudent(courseId, req.user.id);
    return { success: true, data: enrollment, message: 'Enrolled in course successfully.' };
  }

  // 12. Toggle Lesson Progress (STUDENT role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @Post('lessons/:lessonId/progress')
  async toggleLessonProgress(
    @Param('lessonId') lessonId: string,
    @Req() req: any,
    @Body() body: { completed: boolean },
  ) {
    const result = await this.coursesService.toggleLessonProgress(lessonId, req.user.id, body.completed);
    return { success: true, data: result, message: 'Lesson progress synchronized successfully.' };
  }

  // 13. Submit Quiz Answers (STUDENT role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @Post('quizzes/:quizId/submit')
  async submitQuiz(
    @Param('quizId') quizId: string,
    @Req() req: any,
    @Body() body: { answers: number[] },
  ) {
    const result = await this.coursesService.submitQuiz(quizId, req.user.id, body.answers);
    return { success: true, data: result, message: 'Quiz answers processed successfully.' };
  }

  // 14. Submit Assignment Response (STUDENT role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @Post('assignments/:assignmentId/submit')
  async submitAssignment(
    @Param('assignmentId') assignmentId: string,
    @Req() req: any,
    @Body() body: { submissionText: string; fileUrl?: string },
  ) {
    const result = await this.coursesService.submitAssignment(
      assignmentId,
      req.user.id,
      body.submissionText,
      body.fileUrl,
    );
    return { success: true, data: result, message: 'Assignment submitted successfully.' };
  }

  // 15. Grade Assignment Submission (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Post('assignments/submissions/:id/grade')
  async gradeAssignment(
    @Param('id') submissionId: string,
    @Req() req: any,
    @Body() body: { score: number; feedback?: string },
  ) {
    const result = await this.coursesService.gradeAssignment(
      submissionId,
      req.user.id,
      body.score,
      body.feedback,
    );
    return { success: true, data: result, message: 'Assignment graded successfully.' };
  }

  // 16. Update Chapter Module (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Patch('chapters/:chapterId')
  async updateChapter(
    @Param('chapterId') chapterId: string,
    @Req() req: any,
    @Body() dto: UpdateChapterDto,
  ) {
    const updated = await this.coursesService.updateChapter(chapterId, req.user.id, dto);
    return { success: true, data: updated, message: 'Chapter updated successfully.' };
  }

  // 17. Delete Chapter Module (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Delete('chapters/:chapterId')
  async deleteChapter(@Param('chapterId') chapterId: string, @Req() req: any) {
    const result = await this.coursesService.deleteChapter(chapterId, req.user.id);
    return { success: true, data: result, message: 'Chapter deleted successfully.' };
  }

  // 18. Update Lesson Resource (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Patch('lessons/:lessonId')
  async updateLesson(
    @Param('lessonId') lessonId: string,
    @Req() req: any,
    @Body() dto: UpdateLessonDto,
  ) {
    const updated = await this.coursesService.updateLesson(lessonId, req.user.id, dto);
    return { success: true, data: updated, message: 'Lesson updated successfully.' };
  }

  // 19. Delete Lesson Resource (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Delete('lessons/:lessonId')
  async deleteLesson(@Param('lessonId') lessonId: string, @Req() req: any) {
    const result = await this.coursesService.deleteLesson(lessonId, req.user.id);
    return { success: true, data: result, message: 'Lesson deleted successfully.' };
  }

  // 20. Add Resource File to Lesson (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Post('lessons/:lessonId/resources')
  async createResource(
    @Param('lessonId') lessonId: string,
    @Req() req: any,
    @Body() dto: CreateResourceDto,
  ) {
    const resource = await this.coursesService.createResource(lessonId, req.user.id, dto);
    return { success: true, data: resource, message: 'Resource file uploaded successfully.' };
  }

  // 21. Delete Resource File (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Delete('resources/:resourceId')
  async deleteResource(@Param('resourceId') resourceId: string, @Req() req: any) {
    const result = await this.coursesService.deleteResource(resourceId, req.user.id);
    return { success: true, data: result, message: 'Resource file deleted successfully.' };
  }

  // 22. Add Quiz to Course (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Post(':id/quizzes')
  async createQuiz(
    @Param('id') courseId: string,
    @Req() req: any,
    @Body() dto: CreateQuizDto,
  ) {
    const quiz = await this.coursesService.createQuiz(courseId, req.user.id, dto);
    return { success: true, data: quiz, message: 'Quiz created successfully.' };
  }

  // 23. Delete Quiz (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Delete('quizzes/:quizId')
  async deleteQuiz(@Param('quizId') quizId: string, @Req() req: any) {
    const result = await this.coursesService.deleteQuiz(quizId, req.user.id);
    return { success: true, data: result, message: 'Quiz deleted successfully.' };
  }

  // 24. Add Assignment to Course (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Post(':id/assignments')
  async createAssignment(
    @Param('id') courseId: string,
    @Req() req: any,
    @Body() dto: CreateAssignmentDto,
  ) {
    const assignment = await this.coursesService.createAssignment(courseId, req.user.id, dto);
    return { success: true, data: assignment, message: 'Assignment created successfully.' };
  }

  // 25. Delete Assignment (TUTOR role required!)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TUTOR)
  @Delete('assignments/:assignmentId')
  async deleteAssignment(@Param('assignmentId') assignmentId: string, @Req() req: any) {
    const result = await this.coursesService.deleteAssignment(assignmentId, req.user.id);
    return { success: true, data: result, message: 'Assignment deleted successfully.' };
  }
}
