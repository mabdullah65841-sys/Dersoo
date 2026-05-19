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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoursesController = void 0;
const common_1 = require("@nestjs/common");
const courses_service_1 = require("./services/courses.service");
const create_course_dto_1 = require("./dto/create-course.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const types_1 = require("@dersoo/types");
let CoursesController = class CoursesController {
    constructor(coursesService) {
        this.coursesService = coursesService;
    }
    async findAll(tutorId, publishedOnly, search) {
        const isPublishedOnly = publishedOnly !== 'false';
        const courses = await this.coursesService.findAll(tutorId, isPublishedOnly, search);
        return { success: true, data: courses };
    }
    async getMyEnrollments(req) {
        const enrollments = await this.coursesService.getStudentEnrollments(req.user.id);
        return { success: true, data: enrollments };
    }
    async getMyCertificates(req) {
        const certificates = await this.coursesService.getMyCertificates(req.user.id);
        return { success: true, data: certificates };
    }
    async verifyCertificate(credentialId) {
        const verification = await this.coursesService.verifyCertificate(credentialId);
        return { success: true, data: verification };
    }
    async findOne(id) {
        const course = await this.coursesService.findOne(id);
        return { success: true, data: course };
    }
    async createCourse(req, dto) {
        const course = await this.coursesService.createCourse(req.user.id, dto);
        return { success: true, data: course, message: 'Course created successfully.' };
    }
    async updateCourse(id, req, dto) {
        const updated = await this.coursesService.updateCourse(id, req.user.id, dto);
        return { success: true, data: updated, message: 'Course updated successfully.' };
    }
    async deleteCourse(id, req) {
        const res = await this.coursesService.deleteCourse(id, req.user.id);
        return res;
    }
    async createChapter(courseId, req, dto) {
        const chapter = await this.coursesService.createChapter(courseId, req.user.id, dto);
        return { success: true, data: chapter, message: 'Chapter module created successfully.' };
    }
    async createLesson(chapterId, req, dto) {
        const lesson = await this.coursesService.createLesson(chapterId, req.user.id, dto);
        return { success: true, data: lesson, message: 'Lesson resource added successfully.' };
    }
    async enrollStudent(courseId, req) {
        const enrollment = await this.coursesService.enrollStudent(courseId, req.user.id);
        return { success: true, data: enrollment, message: 'Enrolled in course successfully.' };
    }
    async toggleLessonProgress(lessonId, req, body) {
        const result = await this.coursesService.toggleLessonProgress(lessonId, req.user.id, body.completed);
        return { success: true, data: result, message: 'Lesson progress synchronized successfully.' };
    }
    async submitQuiz(quizId, req, body) {
        const result = await this.coursesService.submitQuiz(quizId, req.user.id, body.answers);
        return { success: true, data: result, message: 'Quiz answers processed successfully.' };
    }
    async submitAssignment(assignmentId, req, body) {
        const result = await this.coursesService.submitAssignment(assignmentId, req.user.id, body.submissionText, body.fileUrl);
        return { success: true, data: result, message: 'Assignment submitted successfully.' };
    }
    async gradeAssignment(submissionId, req, body) {
        const result = await this.coursesService.gradeAssignment(submissionId, req.user.id, body.score, body.feedback);
        return { success: true, data: result, message: 'Assignment graded successfully.' };
    }
    async updateChapter(chapterId, req, dto) {
        const updated = await this.coursesService.updateChapter(chapterId, req.user.id, dto);
        return { success: true, data: updated, message: 'Chapter updated successfully.' };
    }
    async deleteChapter(chapterId, req) {
        const result = await this.coursesService.deleteChapter(chapterId, req.user.id);
        return { success: true, data: result, message: 'Chapter deleted successfully.' };
    }
    async updateLesson(lessonId, req, dto) {
        const updated = await this.coursesService.updateLesson(lessonId, req.user.id, dto);
        return { success: true, data: updated, message: 'Lesson updated successfully.' };
    }
    async deleteLesson(lessonId, req) {
        const result = await this.coursesService.deleteLesson(lessonId, req.user.id);
        return { success: true, data: result, message: 'Lesson deleted successfully.' };
    }
    async createResource(lessonId, req, dto) {
        const resource = await this.coursesService.createResource(lessonId, req.user.id, dto);
        return { success: true, data: resource, message: 'Resource file uploaded successfully.' };
    }
    async deleteResource(resourceId, req) {
        const result = await this.coursesService.deleteResource(resourceId, req.user.id);
        return { success: true, data: result, message: 'Resource file deleted successfully.' };
    }
    async createQuiz(courseId, req, dto) {
        const quiz = await this.coursesService.createQuiz(courseId, req.user.id, dto);
        return { success: true, data: quiz, message: 'Quiz created successfully.' };
    }
    async deleteQuiz(quizId, req) {
        const result = await this.coursesService.deleteQuiz(quizId, req.user.id);
        return { success: true, data: result, message: 'Quiz deleted successfully.' };
    }
    async createAssignment(courseId, req, dto) {
        const assignment = await this.coursesService.createAssignment(courseId, req.user.id, dto);
        return { success: true, data: assignment, message: 'Assignment created successfully.' };
    }
    async deleteAssignment(assignmentId, req) {
        const result = await this.coursesService.deleteAssignment(assignmentId, req.user.id);
        return { success: true, data: result, message: 'Assignment deleted successfully.' };
    }
};
exports.CoursesController = CoursesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('tutorId')),
    __param(1, (0, common_1.Query)('publishedOnly')),
    __param(2, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "findAll", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('enrollments/my'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getMyEnrollments", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('certificates/my'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "getMyCertificates", null);
__decorate([
    (0, common_1.Get)('certificates/verify/:credentialId'),
    __param(0, (0, common_1.Param)('credentialId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "verifyCertificate", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "findOne", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, create_course_dto_1.CreateCourseDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createCourse", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.UpdateCourseDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "updateCourse", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleteCourse", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Post)(':id/chapters'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.CreateChapterDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createChapter", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Post)('chapters/:chapterId/lessons'),
    __param(0, (0, common_1.Param)('chapterId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.CreateLessonDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createLesson", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.STUDENT),
    (0, common_1.Post)(':id/enroll'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "enrollStudent", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.STUDENT),
    (0, common_1.Post)('lessons/:lessonId/progress'),
    __param(0, (0, common_1.Param)('lessonId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "toggleLessonProgress", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.STUDENT),
    (0, common_1.Post)('quizzes/:quizId/submit'),
    __param(0, (0, common_1.Param)('quizId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "submitQuiz", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.STUDENT),
    (0, common_1.Post)('assignments/:assignmentId/submit'),
    __param(0, (0, common_1.Param)('assignmentId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "submitAssignment", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Post)('assignments/submissions/:id/grade'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "gradeAssignment", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Patch)('chapters/:chapterId'),
    __param(0, (0, common_1.Param)('chapterId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.UpdateChapterDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "updateChapter", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Delete)('chapters/:chapterId'),
    __param(0, (0, common_1.Param)('chapterId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleteChapter", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Patch)('lessons/:lessonId'),
    __param(0, (0, common_1.Param)('lessonId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.UpdateLessonDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "updateLesson", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Delete)('lessons/:lessonId'),
    __param(0, (0, common_1.Param)('lessonId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleteLesson", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Post)('lessons/:lessonId/resources'),
    __param(0, (0, common_1.Param)('lessonId')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.CreateResourceDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createResource", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Delete)('resources/:resourceId'),
    __param(0, (0, common_1.Param)('resourceId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleteResource", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Post)(':id/quizzes'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.CreateQuizDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createQuiz", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Delete)('quizzes/:quizId'),
    __param(0, (0, common_1.Param)('quizId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleteQuiz", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Post)(':id/assignments'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_course_dto_1.CreateAssignmentDto]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "createAssignment", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    (0, common_1.Delete)('assignments/:assignmentId'),
    __param(0, (0, common_1.Param)('assignmentId')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CoursesController.prototype, "deleteAssignment", null);
exports.CoursesController = CoursesController = __decorate([
    (0, common_1.Controller)('courses'),
    __metadata("design:paramtypes", [courses_service_1.CoursesService])
], CoursesController);
//# sourceMappingURL=courses.controller.js.map