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
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const chat_gateway_1 = require("../../gateways/chat.gateway");
let BookingsService = class BookingsService {
    constructor(prisma, chatGateway) {
        this.prisma = prisma;
        this.chatGateway = chatGateway;
    }
    async createBooking(studentId, dto) {
        const { tutorId, startTime, endTime } = dto;
        const start = new Date(startTime);
        const end = new Date(endTime);
        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            throw new common_1.BadRequestException('Invalid start or end time format');
        }
        if (start >= end) {
            throw new common_1.BadRequestException('Start time must be before end time');
        }
        if (start < new Date()) {
            throw new common_1.BadRequestException('Cannot book sessions in the past');
        }
        const tutor = await this.prisma.tutorProfile.findUnique({
            where: { id: tutorId },
            include: { user: true, availabilities: true },
        });
        if (!tutor) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        if (tutor.userId === studentId) {
            throw new common_1.BadRequestException('You cannot book a session with yourself');
        }
        const dayOfWeek = start.getUTCDay();
        const startHourMin = `${String(start.getUTCHours()).padStart(2, '0')}:${String(start.getUTCMinutes()).padStart(2, '0')}`;
        const endHourMin = `${String(end.getUTCHours()).padStart(2, '0')}:${String(end.getUTCMinutes()).padStart(2, '0')}`;
        const availability = tutor.availabilities.find((a) => a.dayOfWeek === dayOfWeek);
        if (availability && availability.slots) {
            const slots = availability.slots.split(';');
            let isWithinSlot = false;
            for (const slot of slots) {
                const [slotStart, slotEnd] = slot.split('-');
                if (slotStart && slotEnd) {
                    if (startHourMin >= slotStart && endHourMin <= slotEnd) {
                        isWithinSlot = true;
                        break;
                    }
                }
            }
            if (!isWithinSlot) {
                throw new common_1.BadRequestException(`Requested time ${startHourMin}-${endHourMin} is outside of the tutor's available hours on this day`);
            }
        }
        const conflict = await this.prisma.booking.findFirst({
            where: {
                tutorId,
                status: { in: ['PENDING', 'APPROVED'] },
                OR: [
                    {
                        startTime: { lte: start },
                        endTime: { gt: start },
                    },
                    {
                        startTime: { lt: end },
                        endTime: { gte: end },
                    },
                    {
                        startTime: { gte: start },
                        endTime: { lte: end },
                    },
                ],
            },
        });
        if (conflict) {
            throw new common_1.BadRequestException('The requested timeslot conflicts with an existing booking');
        }
        const booking = await this.prisma.booking.create({
            data: {
                studentId,
                tutorId,
                startTime: start,
                endTime: end,
                status: 'PENDING',
            },
            include: {
                tutor: {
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
                student: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });
        try {
            await this.chatGateway.sendSystemNotification(booking.tutor.userId, 'New Booking Request', `${booking.student?.name || 'A student'} has requested a learning session with you.`, 'BOOKING');
        }
        catch (err) {
            console.error('Failed to send booking request notification:', err.message);
        }
        return booking;
    }
    async getStudentBookings(studentId) {
        return this.prisma.booking.findMany({
            where: { studentId },
            include: {
                tutor: {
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
            orderBy: {
                startTime: 'asc',
            },
        });
    }
    async getTutorBookings(tutorUserId) {
        const tutor = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutor) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        return this.prisma.booking.findMany({
            where: { tutorId: tutor.id },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
            orderBy: {
                startTime: 'asc',
            },
        });
    }
    async updateBookingStatus(userId, bookingId, status, userRole) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                tutor: true,
                student: true,
            },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        const normalizedStatus = status.toUpperCase();
        if (!['APPROVED', 'REJECTED', 'CANCELLED'].includes(normalizedStatus)) {
            throw new common_1.BadRequestException('Invalid status update requested');
        }
        if (userRole === 'STUDENT') {
            if (booking.studentId !== userId) {
                throw new common_1.ForbiddenException('You are not authorized to update this booking');
            }
            if (normalizedStatus !== 'CANCELLED') {
                throw new common_1.BadRequestException('Students can only cancel bookings');
            }
        }
        if (userRole === 'TUTOR') {
            if (booking.tutor.userId !== userId) {
                throw new common_1.ForbiddenException('You are not authorized to update this booking');
            }
        }
        const updatedBooking = await this.prisma.booking.update({
            where: { id: bookingId },
            data: {
                status: normalizedStatus,
            },
            include: {
                student: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                tutor: {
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
        try {
            const recipientId = userRole === 'STUDENT' ? updatedBooking.tutor.userId : updatedBooking.studentId;
            const actorName = userRole === 'STUDENT' ? updatedBooking.student.name : updatedBooking.tutor.user.name;
            const actionText = normalizedStatus === 'CANCELLED' ? 'cancelled' : `${normalizedStatus.toLowerCase()} your`;
            await this.chatGateway.sendSystemNotification(recipientId, `Booking ${normalizedStatus}`, `${actorName} has ${actionText} booking session.`, 'BOOKING');
        }
        catch (err) {
            console.error('Failed to send booking status change notification:', err.message);
        }
        return updatedBooking;
    }
    async setAvailability(tutorUserId, dto) {
        const tutor = await this.prisma.tutorProfile.findUnique({
            where: { userId: tutorUserId },
        });
        if (!tutor) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.tutorAvailability.deleteMany({
                where: { tutorProfileId: tutor.id },
            });
            const created = [];
            for (const av of dto.availabilities) {
                if (av.slots && av.slots.trim() !== '') {
                    const item = await tx.tutorAvailability.create({
                        data: {
                            tutorProfileId: tutor.id,
                            dayOfWeek: av.dayOfWeek,
                            slots: av.slots,
                        },
                    });
                    created.push(item);
                }
            }
            return created;
        });
    }
    async getTutorAvailability(tutorProfileId) {
        return this.prisma.tutorAvailability.findMany({
            where: { tutorProfileId },
            orderBy: { dayOfWeek: 'asc' },
        });
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => chat_gateway_1.ChatGateway))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        chat_gateway_1.ChatGateway])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map