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
exports.TutorsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const client_1 = require("@prisma/client");
let TutorsService = class TutorsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(filters) {
        const { query, skill, minPrice, maxPrice, approvedOnly = true } = filters;
        const whereClause = {};
        if (approvedOnly) {
            whereClause.isApproved = true;
        }
        const andConditions = [];
        if (query) {
            andConditions.push({
                OR: [
                    { headline: { contains: query } },
                    { bio: { contains: query } },
                    { skills: { contains: query } },
                    {
                        user: {
                            name: { contains: query },
                        },
                    },
                ],
            });
        }
        if (skill) {
            andConditions.push({
                skills: { contains: skill },
            });
        }
        if (minPrice !== undefined) {
            andConditions.push({
                hourlyRate: { gte: minPrice },
            });
        }
        if (maxPrice !== undefined) {
            andConditions.push({
                hourlyRate: { lte: maxPrice },
            });
        }
        if (andConditions.length > 0) {
            whereClause.AND = andConditions;
        }
        return this.prisma.tutorProfile.findMany({
            where: whereClause,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        isVerified: true,
                    },
                },
                reviews: {
                    select: {
                        rating: true,
                    },
                },
            },
            orderBy: {
                rating: 'desc',
            },
        });
    }
    async findOne(id, currentUserId) {
        const profile = await this.prisma.tutorProfile.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        isVerified: true,
                    },
                },
                courses: {
                    where: { isPublished: true },
                },
                reviews: {
                    include: {
                        student: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
        });
        if (!profile) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        let isFavorited = false;
        if (currentUserId) {
            const favorite = await this.prisma.favorite.findUnique({
                where: {
                    studentId_tutorProfileId: {
                        studentId: currentUserId,
                        tutorProfileId: id,
                    },
                },
            });
            isFavorited = !!favorite;
        }
        return {
            ...profile,
            isFavorited,
        };
    }
    async findOneByUserId(userId) {
        const profile = await this.prisma.tutorProfile.findUnique({
            where: { userId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                availabilities: true,
            },
        });
        if (!profile) {
            throw new common_1.NotFoundException('Tutor profile not found for this user');
        }
        return profile;
    }
    async updateProfile(userId, data) {
        const profile = await this.prisma.tutorProfile.findUnique({
            where: { userId },
        });
        if (!profile) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        const updateData = {
            headline: data.headline,
            bio: data.bio,
            skills: data.skills,
            languages: data.languages,
            experience: data.experience,
            certifications: data.certifications,
            videoUrl: data.videoUrl,
        };
        if (data.hourlyRate !== undefined) {
            updateData.hourlyRate = new client_1.Prisma.Decimal(data.hourlyRate);
        }
        return this.prisma.tutorProfile.update({
            where: { userId },
            data: updateData,
        });
    }
    async addReview(studentId, tutorProfileId, data) {
        const tutor = await this.prisma.tutorProfile.findUnique({
            where: { id: tutorProfileId },
        });
        if (!tutor) {
            throw new common_1.NotFoundException('Tutor not found');
        }
        if (tutor.userId === studentId) {
            throw new common_1.BadRequestException('You cannot review your own tutor profile');
        }
        return this.prisma.$transaction(async (tx) => {
            const review = await tx.review.create({
                data: {
                    studentId,
                    tutorProfileId,
                    rating: data.rating,
                    content: data.content,
                },
                include: {
                    student: {
                        select: {
                            name: true,
                        },
                    },
                },
            });
            const aggregates = await tx.review.aggregate({
                where: { tutorProfileId },
                _avg: { rating: true },
                _count: { rating: true },
            });
            const averageRating = aggregates._avg.rating || 5.0;
            const totalReviews = aggregates._count.rating || 0;
            await tx.tutorProfile.update({
                where: { id: tutorProfileId },
                data: {
                    rating: averageRating,
                    reviewCount: totalReviews,
                },
            });
            return review;
        });
    }
    async toggleFavorite(studentId, tutorProfileId) {
        const profile = await this.prisma.tutorProfile.findUnique({
            where: { id: tutorProfileId },
        });
        if (!profile) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        const existing = await this.prisma.favorite.findUnique({
            where: {
                studentId_tutorProfileId: {
                    studentId,
                    tutorProfileId,
                },
            },
        });
        if (existing) {
            await this.prisma.favorite.delete({
                where: {
                    id: existing.id,
                },
            });
            return { favorited: false };
        }
        else {
            await this.prisma.favorite.create({
                data: {
                    studentId,
                    tutorProfileId,
                },
            });
            return { favorited: true };
        }
    }
    async getFavorites(studentId) {
        return this.prisma.favorite.findMany({
            where: { studentId },
            include: {
                tutorProfile: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                            },
                        },
                    },
                },
            },
        });
    }
    async verifyTutor(id, isApproved) {
        const profile = await this.prisma.tutorProfile.findUnique({
            where: { id },
        });
        if (!profile) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        return this.prisma.tutorProfile.update({
            where: { id },
            data: { isApproved },
        });
    }
};
exports.TutorsService = TutorsService;
exports.TutorsService = TutorsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TutorsService);
//# sourceMappingURL=tutors.service.js.map