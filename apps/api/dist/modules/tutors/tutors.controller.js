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
exports.TutorsController = void 0;
const common_1 = require("@nestjs/common");
const tutors_service_1 = require("./tutors.service");
const update_profile_dto_1 = require("./dto/update-profile.dto");
const create_review_dto_1 = require("./dto/create-review.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const types_1 = require("@dersoo/types");
const jwt_1 = require("@nestjs/jwt");
let TutorsController = class TutorsController {
    constructor(tutorsService, jwtService) {
        this.tutorsService = tutorsService;
        this.jwtService = jwtService;
    }
    async findAll(query, skill, minPrice, maxPrice, approvedOnly) {
        return this.tutorsService.findAll({
            query,
            skill,
            minPrice: minPrice ? parseFloat(minPrice) : undefined,
            maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
            approvedOnly: approvedOnly !== 'false',
        });
    }
    async getFavorites(req) {
        return this.tutorsService.getFavorites(req.user.sub);
    }
    async getMyProfile(req) {
        return this.tutorsService.findOneByUserId(req.user.sub);
    }
    async updateMyProfile(req, updateProfileDto) {
        return this.tutorsService.updateProfile(req.user.sub, updateProfileDto);
    }
    async findOne(id, req) {
        let userId = undefined;
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            try {
                const token = authHeader.split(' ')[1];
                const payload = await this.jwtService.verifyAsync(token, {
                    secret: process.env.JWT_SECRET || 'dersoo-super-secret-key-12345',
                });
                userId = payload.sub;
            }
            catch (e) {
            }
        }
        return this.tutorsService.findOne(id, userId);
    }
    async addReview(id, req, createReviewDto) {
        return this.tutorsService.addReview(req.user.sub, id, createReviewDto);
    }
    async toggleFavorite(id, req) {
        return this.tutorsService.toggleFavorite(req.user.sub, id);
    }
    async verifyTutor(id, isApproved) {
        if (isApproved === undefined) {
            throw new common_1.BadRequestException('isApproved field is required');
        }
        return this.tutorsService.verifyTutor(id, isApproved);
    }
};
exports.TutorsController = TutorsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('query')),
    __param(1, (0, common_1.Query)('skill')),
    __param(2, (0, common_1.Query)('minPrice')),
    __param(3, (0, common_1.Query)('maxPrice')),
    __param(4, (0, common_1.Query)('approvedOnly')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('favorites'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.STUDENT),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "getFavorites", null);
__decorate([
    (0, common_1.Get)('profile/me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "getMyProfile", null);
__decorate([
    (0, common_1.Patch)('profile/me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.TUTOR),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, update_profile_dto_1.UpdateProfileDto]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "updateMyProfile", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(':id/reviews'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.STUDENT),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, create_review_dto_1.CreateReviewDto]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "addReview", null);
__decorate([
    (0, common_1.Post)(':id/favorite'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.STUDENT),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "toggleFavorite", null);
__decorate([
    (0, common_1.Post)(':id/verify'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)(types_1.UserRole.ADMIN, types_1.UserRole.MODERATOR),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)('isApproved')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Boolean]),
    __metadata("design:returntype", Promise)
], TutorsController.prototype, "verifyTutor", null);
exports.TutorsController = TutorsController = __decorate([
    (0, common_1.Controller)('tutors'),
    __metadata("design:paramtypes", [tutors_service_1.TutorsService,
        jwt_1.JwtService])
], TutorsController);
//# sourceMappingURL=tutors.controller.js.map