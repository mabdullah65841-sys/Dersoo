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
exports.AiController = void 0;
const common_1 = require("@nestjs/common");
const ai_service_1 = require("../services/ai.service");
const jwt_auth_guard_1 = require("../../../common/guards/jwt-auth.guard");
const ai_dto_1 = require("../dto/ai.dto");
let AiController = class AiController {
    constructor(aiService) {
        this.aiService = aiService;
    }
    async chatWithTutor(req, body) {
        return this.aiService.chatWithTutor(req.user.userId, body.message, body.courseId, body.history);
    }
    async generateLearningPath(req, body) {
        return this.aiService.generateLearningPath(req.user.userId, body.targetCareer, body.currentSkillLevel);
    }
    async generatePracticeQuiz(req, body) {
        return this.aiService.generatePracticeQuiz(req.user.userId, body.topic, body.level, body.numQuestions);
    }
    async summarizeLesson(req, body) {
        return this.aiService.summarizeLesson(req.user.userId, body.lessonId);
    }
    async getRecommendations(req) {
        return this.aiService.getPersonalizedRecommendations(req.user.userId);
    }
};
exports.AiController = AiController;
__decorate([
    (0, common_1.Post)('chat'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ai_dto_1.ChatRequestDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "chatWithTutor", null);
__decorate([
    (0, common_1.Post)('learning-path'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ai_dto_1.GenerateLearningPathDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "generateLearningPath", null);
__decorate([
    (0, common_1.Post)('generate-quiz'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ai_dto_1.GenerateQuizDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "generatePracticeQuiz", null);
__decorate([
    (0, common_1.Post)('summarize-lesson'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, ai_dto_1.SummarizeLessonDto]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "summarizeLesson", null);
__decorate([
    (0, common_1.Get)('recommendations'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AiController.prototype, "getRecommendations", null);
exports.AiController = AiController = __decorate([
    (0, common_1.Controller)('ai'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [ai_service_1.AiService])
], AiController);
//# sourceMappingURL=ai.controller.js.map