import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
  Req,
  BadRequestException,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@dersoo/types';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  @Roles(UserRole.STUDENT)
  async createBooking(@Req() req, @Body() createBookingDto: CreateBookingDto) {
    return this.bookingsService.createBooking(req.user.sub, createBookingDto);
  }

  @Get('student')
  @Roles(UserRole.STUDENT)
  async getStudentBookings(@Req() req) {
    return this.bookingsService.getStudentBookings(req.user.sub);
  }

  @Get('tutor')
  @Roles(UserRole.TUTOR)
  async getTutorBookings(@Req() req) {
    return this.bookingsService.getTutorBookings(req.user.sub);
  }

  @Patch(':id/status')
  async updateBookingStatus(
    @Req() req,
    @Param('id') id: string,
    @Body('status') status: string
  ) {
    if (!status) {
      throw new BadRequestException('Status field is required');
    }
    return this.bookingsService.updateBookingStatus(
      req.user.sub,
      id,
      status,
      req.user.role
    );
  }

  @Post('availability')
  @Roles(UserRole.TUTOR)
  async setAvailability(@Req() req, @Body() setAvailabilityDto: SetAvailabilityDto) {
    return this.bookingsService.setAvailability(req.user.sub, setAvailabilityDto);
  }

  @Get('availability/:tutorProfileId')
  async getTutorAvailability(@Param('tutorProfileId') tutorProfileId: string) {
    return this.bookingsService.getTutorAvailability(tutorProfileId);
  }
}
