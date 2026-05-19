import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UserRole } from '@dersoo/types';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(email: string, passwordHash: string, name: string, role: UserRole) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('A user with this email already exists');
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
          isVerified: role === UserRole.ADMIN, // auto-verify admins
        },
      });

      if (role === UserRole.TUTOR) {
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

  async findOneByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        tutorProfile: true,
      },
    });
  }

  async findOneById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        tutorProfile: true,
      },
    });
  }

  async update(id: string, data: { name?: string; avatar?: string; bio?: string; email?: string; phone?: string; password?: string }) {
    const updateData: any = {};
    
    if (data.name !== undefined) updateData.name = data.name;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (data.phone !== undefined) updateData.phone = data.phone;
    
    if (data.email !== undefined) {
      const existing = await this.prisma.user.findUnique({
        where: { email: data.email },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException('A user with this email already exists');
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
}
