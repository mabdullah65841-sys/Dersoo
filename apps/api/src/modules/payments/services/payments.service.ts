import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ChatGateway } from '../../../gateways/chat.gateway';

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly chatGateway: ChatGateway,
  ) {}

  /**
   * Create course purchase payment intent
   */
  async createCoursePaymentIntent(courseId: string, userId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: { tutor: { include: { user: true } } },
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    // Check if already enrolled
    const existingEnrollment = await this.prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId: userId,
          courseId,
        },
      },
    });

    if (existingEnrollment) {
      throw new BadRequestException('You are already enrolled in this course.');
    }

    const price = Number(course.price);

    // Create dynamic Stripe client-secret or mock equivalent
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

  /**
   * Create booking session payment intent
   */
  async createBookingPaymentIntent(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { tutor: { include: { user: true } } },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.studentId !== userId) {
      throw new ForbiddenException('You are not authorized to pay for this booking.');
    }

    const hourlyRate = booking.tutor.hourlyRate ? Number(booking.tutor.hourlyRate) : 50;
    
    // Calculate total hours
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

  /**
   * Create active plan subscription
   */
  async createSubscription(planType: string, userId: string) {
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
      throw new NotFoundException('User not found');
    }

    const stripeSubscriptionId = `sub_${Math.random().toString(36).substring(2, 15)}`;
    const stripePaymentIntentId = `pi_${Math.random().toString(36).substring(2, 15)}`;

    // Create or Update Active subscription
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

    // If Free or price is 0, fulfill subscription instantly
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

  /**
   * Confirm/Fulfill payment via webhook trigger or direct checkout simulation
   */
  async confirmPayment(stripePaymentIntentId: string) {
    const transaction = await this.prisma.transaction.findFirst({
      where: { stripePaymentIntentId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found for payment intent');
    }

    if (transaction.status === 'COMPLETED') {
      return transaction;
    }

    // 1. Update Transaction Status
    const updatedTransaction = await this.prisma.transaction.update({
      where: { id: transaction.id },
      data: { status: 'COMPLETED' },
    });

    this.logger.log(`Transaction ${transaction.id} set to COMPLETED.`);

    // 2. Business Logic based on Payment Type
    if (transaction.type === 'COURSE_PURCHASE' && transaction.courseId) {
      // Enroll Student
      await this.prisma.enrollment.create({
        data: {
          studentId: transaction.userId,
          courseId: transaction.courseId,
          progress: 0,
          completed: false,
        },
      });

      // Platform commission payout calculation (15%)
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

      // Send Instant Notification via WS
      await this.chatGateway.sendSystemNotification(
        transaction.userId,
        'Course Purchased Successfully!',
        `You have successfully unlocked your course: ${course?.title || 'Course'}.`,
        'SYSTEM'
      );
    } else if (transaction.type === 'TUTOR_SESSION' && transaction.bookingId) {
      // Update Booking to CONFIRMED
      const booking = await this.prisma.booking.update({
        where: { id: transaction.bookingId },
        data: { status: 'CONFIRMED' },
      });

      // Calculate platform commission (15%)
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

      // Send System Alerts
      await this.chatGateway.sendSystemNotification(
        transaction.userId,
        'Booking Confirmed & Paid!',
        'Your tutor session booking has been successfully paid and is now confirmed.',
        'BOOKING'
      );
    }

    // 3. Generate Invoice
    await this.generateInvoice(transaction.id, transaction.userId);

    return updatedTransaction;
  }

  /**
   * Generate clean invoice records
   */
  async generateInvoice(transactionId: string, userId: string) {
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

  /**
   * Get transaction history for user
   */
  async getTransactionHistory(userId: string) {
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

  /**
   * Get billing invoices for student/tutor
   */
  async getInvoices(userId: string) {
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

  /**
   * Get tutor revenue metrics analytics
   */
  async getTutorRevenueAnalytics(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { tutorProfile: true },
    });

    if (!user || !user.tutorProfile) {
      throw new NotFoundException('Tutor profile not found');
    }

    const tutorProfileId = user.tutorProfile.id;

    // Fetch Completed payouts
    const payouts = await this.prisma.payout.findMany({
      where: { tutorProfileId },
    });

    const totalRevenue = payouts.reduce((acc, p) => acc + Number(p.amount), 0);
    const totalCommissions = payouts.reduce((acc, p) => acc + Number(p.commission), 0);
    const netEarnings = payouts.reduce((acc, p) => acc + Number(p.netAmount), 0);

    // Bookings count
    const totalBookings = await this.prisma.booking.count({
      where: { tutorId: tutorProfileId, status: 'CONFIRMED' },
    });

    // Monthly breakdown simulation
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
}
