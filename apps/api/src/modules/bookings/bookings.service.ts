import { Injectable, NotFoundException, BadRequestException, ForbiddenException, Inject, forwardRef } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { SetAvailabilityDto } from './dto/set-availability.dto';
import { ChatGateway } from '../../gateways/chat.gateway';

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => ChatGateway))
    private readonly chatGateway: ChatGateway,
  ) {}

  async createBooking(studentId: string, dto: CreateBookingDto) {
    const { tutorId, startTime, endTime } = dto;

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new BadRequestException('Invalid start or end time format');
    }

    if (start >= end) {
      throw new BadRequestException('Start time must be before end time');
    }

    if (start < new Date()) {
      throw new BadRequestException('Cannot book sessions in the past');
    }

    // 1. Fetch tutor profile
    const tutor = await this.prisma.tutorProfile.findUnique({
      where: { id: tutorId },
      include: { user: true, availabilities: true },
    });

    if (!tutor) {
      throw new NotFoundException('Tutor profile not found');
    }

    if (tutor.userId === studentId) {
      throw new BadRequestException('You cannot book a session with yourself');
    }

    // 2. Validate availability slots if set
    const dayOfWeek = start.getUTCDay(); // 0 = Sunday, 1 = Monday, etc.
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
        throw new BadRequestException(
          `Requested time ${startHourMin}-${endHourMin} is outside of the tutor's available hours on this day`
        );
      }
    }

    // 3. Check for booking conflicts (APPROVED or PENDING status)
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
      throw new BadRequestException('The requested timeslot conflicts with an existing booking');
    }

    // 4. Create the booking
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
      await this.chatGateway.sendSystemNotification(
        booking.tutor.userId,
        'New Booking Request',
        `${booking.student?.name || 'A student'} has requested a learning session with you.`,
        'BOOKING'
      );
    } catch (err) {
      console.error('Failed to send booking request notification:', err.message);
    }

    return booking;
  }

  async getStudentBookings(studentId: string) {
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

  async getTutorBookings(tutorUserId: string) {
    const tutor = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutor) {
      throw new NotFoundException('Tutor profile not found');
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

  async updateBookingStatus(userId: string, bookingId: string, status: string, userRole: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        tutor: true,
        student: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const normalizedStatus = status.toUpperCase();
    if (!['APPROVED', 'REJECTED', 'CANCELLED'].includes(normalizedStatus)) {
      throw new BadRequestException('Invalid status update requested');
    }

    // Authorization constraints:
    // Students can only CANCEL their own bookings.
    if (userRole === 'STUDENT') {
      if (booking.studentId !== userId) {
        throw new ForbiddenException('You are not authorized to update this booking');
      }
      if (normalizedStatus !== 'CANCELLED') {
        throw new BadRequestException('Students can only cancel bookings');
      }
    }

    // Tutors can APPROVE, REJECT, or CANCEL bookings sent to them.
    if (userRole === 'TUTOR') {
      if (booking.tutor.userId !== userId) {
        throw new ForbiddenException('You are not authorized to update this booking');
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
      
      await this.chatGateway.sendSystemNotification(
        recipientId,
        `Booking ${normalizedStatus}`,
        `${actorName} has ${actionText} booking session.`,
        'BOOKING'
      );
    } catch (err) {
      console.error('Failed to send booking status change notification:', err.message);
    }

    return updatedBooking;
  }

  async setAvailability(tutorUserId: string, dto: SetAvailabilityDto) {
    const tutor = await this.prisma.tutorProfile.findUnique({
      where: { userId: tutorUserId },
    });

    if (!tutor) {
      throw new NotFoundException('Tutor profile not found');
    }

    return this.prisma.$transaction(async (tx) => {
      // Delete all existing availabilities
      await tx.tutorAvailability.deleteMany({
        where: { tutorProfileId: tutor.id },
      });

      // Create new ones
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

  async getTutorAvailability(tutorProfileId: string) {
    return this.prisma.tutorAvailability.findMany({
      where: { tutorProfileId },
      orderBy: { dayOfWeek: 'asc' },
    });
  }
}
