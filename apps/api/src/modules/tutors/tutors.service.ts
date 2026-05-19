import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateReviewDto } from './dto/create-review.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TutorsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: {
    query?: string;
    skill?: string;
    minPrice?: number;
    maxPrice?: number;
    approvedOnly?: boolean;
  }) {
    const { query, skill, minPrice, maxPrice, approvedOnly = true } = filters;

    const whereClause: Prisma.TutorProfileWhereInput = {};

    // Approved only constraint
    if (approvedOnly) {
      whereClause.isApproved = true;
    }

    const andConditions: Prisma.TutorProfileWhereInput[] = [];

    // Query constraint (matches name, headline, bio, or skills)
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

    // Specific skill filter
    if (skill) {
      andConditions.push({
        skills: { contains: skill },
      });
    }

    // Price constraints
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

  async findOne(id: string, currentUserId?: string) {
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
      throw new NotFoundException('Tutor profile not found');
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

  async findOneByUserId(userId: string) {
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
      throw new NotFoundException('Tutor profile not found for this user');
    }

    return profile;
  }

  async updateProfile(userId: string, data: UpdateProfileDto) {
    // Check if profile exists
    const profile = await this.prisma.tutorProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('Tutor profile not found');
    }

    // Convert hourlyRate to dynamic decimal if defined
    const updateData: Prisma.TutorProfileUpdateInput = {
      headline: data.headline,
      bio: data.bio,
      skills: data.skills,
      languages: data.languages,
      experience: data.experience,
      certifications: data.certifications,
      videoUrl: data.videoUrl,
    };

    if (data.hourlyRate !== undefined) {
      updateData.hourlyRate = new Prisma.Decimal(data.hourlyRate);
    }

    return this.prisma.tutorProfile.update({
      where: { userId },
      data: updateData,
    });
  }

  async addReview(studentId: string, tutorProfileId: string, data: CreateReviewDto) {
    // Verify tutor exists
    const tutor = await this.prisma.tutorProfile.findUnique({
      where: { id: tutorProfileId },
    });

    if (!tutor) {
      throw new NotFoundException('Tutor not found');
    }

    if (tutor.userId === studentId) {
      throw new BadRequestException('You cannot review your own tutor profile');
    }

    return this.prisma.$transaction(async (tx) => {
      // Create review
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

      // Recalculate average rating and reviewCount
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

  async toggleFavorite(studentId: string, tutorProfileId: string) {
    const profile = await this.prisma.tutorProfile.findUnique({
      where: { id: tutorProfileId },
    });

    if (!profile) {
      throw new NotFoundException('Tutor profile not found');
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
    } else {
      await this.prisma.favorite.create({
        data: {
          studentId,
          tutorProfileId,
        },
      });
      return { favorited: true };
    }
  }

  async getFavorites(studentId: string) {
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

  async verifyTutor(id: string, isApproved: boolean) {
    const profile = await this.prisma.tutorProfile.findUnique({
      where: { id },
    });

    if (!profile) {
      throw new NotFoundException('Tutor profile not found');
    }

    return this.prisma.tutorProfile.update({
      where: { id },
      data: { isApproved },
    });
  }
}
