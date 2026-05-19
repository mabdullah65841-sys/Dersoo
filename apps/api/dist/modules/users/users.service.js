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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const types_1 = require("@dersoo/types");
const bcrypt = require("bcryptjs");
let UsersService = class UsersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(email, passwordHash, name, role) {
        const existing = await this.prisma.user.findUnique({ where: { email } });
        if (existing) {
            throw new common_1.ConflictException('A user with this email already exists');
        }
        const passwordSalt = await bcrypt.genSalt(10);
        const encryptedPassword = await bcrypt.hash(passwordHash, passwordSalt);
        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email,
                    passwordHash: encryptedPassword,
                    name,
                    role,
                    isVerified: role === types_1.UserRole.ADMIN,
                },
            });
            if (role === types_1.UserRole.TUTOR) {
                await tx.tutorProfile.create({
                    data: {
                        userId: user.id,
                        headline: 'Educator onboarding at Dersoo',
                        bio: 'I am a professional educator ready to share knowledge.',
                        skills: '',
                        isApproved: false,
                    },
                });
            }
            return user;
        });
    }
    async findOneByEmail(email) {
        return this.prisma.user.findUnique({
            where: { email },
            include: {
                tutorProfile: true,
            },
        });
    }
    async findOneById(id) {
        return this.prisma.user.findUnique({
            where: { id },
            include: {
                tutorProfile: true,
            },
        });
    }
    async update(id, data) {
        const updateData = {};
        if (data.name !== undefined)
            updateData.name = data.name;
        if (data.avatar !== undefined)
            updateData.avatar = data.avatar;
        if (data.bio !== undefined)
            updateData.bio = data.bio;
        if (data.phone !== undefined)
            updateData.phone = data.phone;
        if (data.email !== undefined) {
            const existing = await this.prisma.user.findUnique({
                where: { email: data.email },
            });
            if (existing && existing.id !== id) {
                throw new common_1.ConflictException('A user with this email already exists');
            }
            updateData.email = data.email;
        }
        if (data.password !== undefined && data.password !== '') {
            const passwordSalt = await bcrypt.genSalt(10);
            updateData.passwordHash = await bcrypt.hash(data.password, passwordSalt);
        }
        return this.prisma.user.update({
            where: { id },
            data: updateData,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                avatar: true,
                bio: true,
                phone: true,
                isVerified: true,
            },
        });
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map