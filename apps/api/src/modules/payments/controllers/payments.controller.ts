import { Controller, Get, Post, Body, UseGuards, Req, Param } from '@nestjs/common';
import { PaymentsService } from '../services/payments.service';
import { PurchaseCourseDto } from '../dto/purchase-course.dto';
import { PayBookingDto } from '../dto/pay-booking.dto';
import { CreateSubscriptionDto } from '../dto/create-subscription.dto';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../../common/guards/roles.guard';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('checkout/course')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async checkoutCourse(@Req() req, @Body() purchaseCourseDto: PurchaseCourseDto) {
    return this.paymentsService.createCoursePaymentIntent(
      purchaseCourseDto.courseId,
      req.user.sub,
    );
  }

  @Post('checkout/booking')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async checkoutBooking(@Req() req, @Body() payBookingDto: PayBookingDto) {
    return this.paymentsService.createBookingPaymentIntent(
      payBookingDto.bookingId,
      req.user.sub,
    );
  }

  @Post('checkout/subscription')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async checkoutSubscription(@Req() req, @Body() createSubscriptionDto: CreateSubscriptionDto) {
    return this.paymentsService.createSubscription(
      createSubscriptionDto.planType,
      req.user.sub,
    );
  }

  @Post('confirm/:stripePaymentIntentId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async confirmPaymentIntent(
    @Req() req,
    @Param('stripePaymentIntentId') stripePaymentIntentId: string,
  ) {
    return this.paymentsService.confirmPayment(stripePaymentIntentId);
  }

  @Get('transactions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getTransactions(@Req() req) {
    return this.paymentsService.getTransactionHistory(req.user.sub);
  }

  @Get('invoices')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getInvoices(@Req() req) {
    return this.paymentsService.getInvoices(req.user.sub);
  }

  @Get('analytics/tutor')
  @UseGuards(JwtAuthGuard, RolesGuard)
  async getTutorAnalytics(@Req() req) {
    return this.paymentsService.getTutorRevenueAnalytics(req.user.sub);
  }
}
