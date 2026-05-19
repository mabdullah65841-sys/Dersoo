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
var PaymentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
const chat_gateway_1 = require("../../../gateways/chat.gateway");
let PaymentsService = PaymentsService_1 = class PaymentsService {
    constructor(prisma, chatGateway) {
        this.prisma = prisma;
        this.chatGateway = chatGateway;
        this.logger = new common_1.Logger(PaymentsService_1.name);
    }
    async createCoursePaymentIntent(courseId, userId) {
        const course = await this.prisma.course.findUnique({
            where: { id: courseId },
            include: { tutor: { include: { user: true } } },
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        const existingEnrollment = await this.prisma.enrollment.findUnique({
            where: {
                studentId_courseId: {
                    studentId: userId,
                    courseId,
                },
            },
        });
        if (existingEnrollment) {
            throw new common_1.BadRequestException('You are already enrolled in this course.');
        }
        const price = Number(course.price);
        const stripePaymentIntentId = `pi_${Math.random().toString(36).substring(2, 15)}`;
        const clientSecret = `${stripePaymentIntentId}_secret_${Math.random().toString(36).substring(2, 10)}`;
        const transaction = await this.prisma.transaction.create({
            data: {
                userId,
                amount: price,
                currency: 'USD',
                status: 'PENDING',
                type: 'COURSE_PURCHASE',
                stripePaymentIntentId,
                courseId,
            },
        });
        return {
            transactionId: transaction.id,
            stripePaymentIntentId,
            clientSecret,
            amount: price,
            currency: 'USD',
        };
    }
    async createBookingPaymentIntent(bookingId, userId) {
        const booking = await this.prisma.booking.findUnique({
            where: { id: bookingId },
            include: { tutor: { include: { user: true } } },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        if (booking.studentId !== userId) {
            throw new common_1.ForbiddenException('You are not authorized to pay for this booking.');
        }
        const hourlyRate = booking.tutor.hourlyRate ? Number(booking.tutor.hourlyRate) : 50;
        const start = new Date(booking.startTime).getTime();
        const end = new Date(booking.endTime).getTime();
        const diffHours = Math.max(0.5, (end - start) / (1000 * 60 * 60));
        const totalAmount = hourlyRate * diffHours;
        const stripePaymentIntentId = `pi_${Math.random().toString(36).substring(2, 15)}`;
        const clientSecret = `${stripePaymentIntentId}_secret_${Math.random().toString(36).substring(2, 10)}`;
        const transaction = await this.prisma.transaction.create({
            data: {
                userId,
                amount: totalAmount,
                currency: 'USD',
                status: 'PENDING',
                type: 'TUTOR_SESSION',
                stripePaymentIntentId,
                bookingId,
            },
        });
        return {
            transactionId: transaction.id,
            stripePaymentIntentId,
            clientSecret,
            amount: totalAmount,
            currency: 'USD',
        };
    }
    async createSubscription(planType, userId) {
        const prices = {
            FREE: 0,
            PRO_TUTOR: 29.99,
            ENTERPRISE: 299.99,
        };
        const price = prices[planType] ?? 0;
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { tutorProfile: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const stripeSubscriptionId = `sub_${Math.random().toString(36).substring(2, 15)}`;
        const stripePaymentIntentId = `pi_${Math.random().toString(36).substring(2, 15)}`;
        const currentPeriodStart = new Date();
        const currentPeriodEnd = new Date();
        currentPeriodEnd.setMonth(currentPeriodEnd.getMonth() + 1);
        const subscription = await this.prisma.subscription.create({
            data: {
                userId,
                tutorProfileId: user.tutorProfile?.id || null,
                planType,
                status: price === 0 ? 'ACTIVE' : 'PENDING',
                stripeSubscriptionId,
                price,
                currentPeriodStart,
                currentPeriodEnd,
            },
        });
        const transaction = await this.prisma.transaction.create({
            data: {
                userId,
                amount: price,
                currency: 'USD',
                status: price === 0 ? 'COMPLETED' : 'PENDING',
                type: 'SUBSCRIPTION',
                stripePaymentIntentId,
            },
        });
        if (price === 0) {
            await this.generateInvoice(transaction.id, userId);
        }
        return {
            subscriptionId: subscription.id,
            transactionId: transaction.id,
            stripeSubscriptionId,
            amount: price,
            status: subscription.status,
        };
    }
    async confirmPayment(stripePaymentIntentId) {
        const transaction = await this.prisma.transaction.findFirst({
            where: { stripePaymentIntentId },
        });
        if (!transaction) {
            throw new common_1.NotFoundException('Transaction not found for payment intent');
        }
        if (transaction.status === 'COMPLETED') {
            return transaction;
        }
        const updatedTransaction = await this.prisma.transaction.update({
            where: { id: transaction.id },
            data: { status: 'COMPLETED' },
        });
        this.logger.log(`Transaction ${transaction.id} set to COMPLETED.`);
        if (transaction.type === 'COURSE_PURCHASE' && transaction.courseId) {
            await this.prisma.enrollment.create({
                data: {
                    studentId: transaction.userId,
                    courseId: transaction.courseId,
                    progress: 0,
                    completed: false,
                },
            });
            const course = await this.prisma.course.findUnique({
                where: { id: transaction.courseId },
            });
            if (course) {
                const amount = Number(transaction.amount);
                const commission = amount * 0.15;
                const netAmount = amount - commission;
                await this.prisma.payout.create({
                    data: {
                        tutorProfileId: course.tutorId,
                        amount,
                        commission,
                        netAmount,
                        status: 'COMPLETED',
                    },
                });
            }
            await this.chatGateway.sendSystemNotification(transaction.userId, 'Course Purchased Successfully!', `You have successfully unlocked your course: ${course?.title || 'Course'}.`, 'SYSTEM');
        }
        else if (transaction.type === 'TUTOR_SESSION' && transaction.bookingId) {
            const booking = await this.prisma.booking.update({
                where: { id: transaction.bookingId },
                data: { status: 'CONFIRMED' },
            });
            const amount = Number(transaction.amount);
            const commission = amount * 0.15;
            const netAmount = amount - commission;
            await this.prisma.payout.create({
                data: {
                    tutorProfileId: booking.tutorId,
                    amount,
                    commission,
                    netAmount,
                    status: 'COMPLETED',
                },
            });
            await this.chatGateway.sendSystemNotification(transaction.userId, 'Booking Confirmed & Paid!', 'Your tutor session booking has been successfully paid and is now confirmed.', 'BOOKING');
        }
        await this.generateInvoice(transaction.id, transaction.userId);
        return updatedTransaction;
    }
    async generateInvoice(transactionId, userId) {
        const totalInvoices = await this.prisma.invoice.count();
        const seq = String(totalInvoices + 1).padStart(4, '0');
        const invoiceNumber = `INV-${new Date().getFullYear()}-${seq}`;
        return this.prisma.invoice.create({
            data: {
                userId,
                transactionId,
                invoiceNumber,
                pdfUrl: `/api/payments/invoices/${invoiceNumber}.pdf`,
            },
        });
    }
    async getTransactionHistory(userId) {
        return this.prisma.transaction.findMany({
            where: { userId },
            include: {
                course: true,
                booking: {
                    include: {
                        tutor: {
                            include: {
                                user: {
                                    select: { name: true, email: true },
                                },
                            },
                        },
                    },
                },
                invoice: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getInvoices(userId) {
        return this.prisma.invoice.findMany({
            where: { userId },
            include: {
                transaction: {
                    include: {
                        course: true,
                        booking: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getTutorRevenueAnalytics(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { tutorProfile: true },
        });
        if (!user || !user.tutorProfile) {
            throw new common_1.NotFoundException('Tutor profile not found');
        }
        const tutorProfileId = user.tutorProfile.id;
        const payouts = await this.prisma.payout.findMany({
            where: { tutorProfileId },
        });
        const totalRevenue = payouts.reduce((acc, p) => acc + Number(p.amount), 0);
        const totalCommissions = payouts.reduce((acc, p) => acc + Number(p.commission), 0);
        const netEarnings = payouts.reduce((acc, p) => acc + Number(p.netAmount), 0);
        const totalBookings = await this.prisma.booking.count({
            where: { tutorId: tutorProfileId, status: 'CONFIRMED' },
        });
        const monthlyRevenue = [
            { month: 'Jan', revenue: netEarnings * 0.15 },
            { month: 'Feb', revenue: netEarnings * 0.20 },
            { month: 'Mar', revenue: netEarnings * 0.25 },
            { month: 'Apr', revenue: netEarnings * 0.18 },
            { month: 'May', revenue: netEarnings * 0.22 },
        ];
        return {
            summary: {
                totalRevenue,
                totalCommissions,
                netEarnings,
                totalBookings,
            },
            monthlyRevenue,
            payouts: payouts.map(p => ({
                id: p.id,
                amount: Number(p.amount),
                commission: Number(p.commission),
                netAmount: Number(p.netAmount),
                status: p.status,
                createdAt: p.createdAt,
            })),
        };
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = PaymentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        chat_gateway_1.ChatGateway])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map