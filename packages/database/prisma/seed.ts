import { PrismaClient } from '@prisma/client';
import { Role } from '../src/index';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash('password123', salt);

  console.log('🌱 Seeding DERSOO database...');

  // Student: Ali Hassan
  const student = await prisma.user.upsert({
    where: { email: 'ali@dersoo.com' },
    update: {},
    create: {
      email: 'ali@dersoo.com',
      passwordHash,
      name: 'Ali Hassan',
      role: Role.STUDENT,
      isVerified: true,
    },
  });
  console.log(`- Seeded Student: ${student.name} (${student.email})`);

  // Tutor: Sarah Johnson
  const tutor = await prisma.user.upsert({
    where: { email: 'sarah@dersoo.com' },
    update: {},
    create: {
      email: 'sarah@dersoo.com',
      passwordHash,
      name: 'Sarah Johnson',
      role: Role.TUTOR,
      isVerified: true,
      tutorProfile: {
        create: {
          headline: 'Expert Web Development & Software Architecture Mentor',
          bio: 'Hi, I am Sarah! I have over 10 years of experience teaching fullstack technologies globally. I specialize in Next.js, NestJS, React, and building massive cloud architectures.',
          hourlyRate: 75.00,
          skills: 'Next.js, NestJS, React, TypeScript, Node.js, Software Architecture, SQLite',
          isApproved: true,
        },
      },
    },
  });
  console.log(`- Seeded Tutor: ${tutor.name} (${tutor.email})`);

  // Platform Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dersoo.com' },
    update: {},
    create: {
      email: 'admin@dersoo.com',
      passwordHash,
      name: 'Dersoo System Admin',
      role: Role.ADMIN,
      isVerified: true,
    },
  });
  console.log(`- Seeded Admin: ${admin.name} (${admin.email})`);

  // Fetch Sarah's tutor profile
  const sarahProfile = await prisma.tutorProfile.findUnique({
    where: { userId: tutor.id },
  });

  if (sarahProfile) {
    console.log('🌱 Seeding Course, Chapters, Lessons, Quizzes & Assignments for Sarah Johnson...');

    // Delete existing courses to avoid duplicate seed issues
    await prisma.course.deleteMany({
      where: { tutorId: sarahProfile.id },
    });

    // 1. Seed Recorded Course: Modern Enterprise Web Architecture with Next.js 16
    const course1 = await prisma.course.create({
      data: {
        tutorId: sarahProfile.id,
        title: 'Modern Enterprise Web Architecture with Next.js 16',
        description: 'Master absolute-premium Next.js 16 App Router systems, Turbopack compiling, custom Tailwind HSL theme tokens, state-of-the-art visual styling, and robust NestJS backend bindings.',
        price: 149.99,
        type: 'RECORDED',
        imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=60',
        isPublished: true,
        chapters: {
          create: [
            {
              title: 'Module 1: Introduction to Next.js 16 and Turbopack',
              sortOrder: 1,
              lessons: {
                create: [
                  {
                    title: 'Lesson 1: Getting Started & Routing Architecture',
                    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
                    content: 'In this lesson, we explore the Next.js 16 App Router folder structures, server versus client components boundaries, and high-performance routing.',
                    sortOrder: 1,
                    resources: {
                      create: [
                        {
                          title: 'Next.js 16 Core Cheat Sheet.pdf',
                          fileUrl: '/downloads/nextjs-cheat-sheet.pdf',
                          fileSize: '1.8 MB',
                        },
                      ],
                    },
                  },
                  {
                    title: 'Lesson 2: Designing Premium UI Components',
                    videoUrl: 'https://www.w3schools.com/html/movie.mp4',
                    content: 'Learn how to configure harmonized Tailwind CSS HSL palettes, establish glassmorphic backdrops, design custom hover animations, and build state-of-the-art interactive micro-interactions.',
                    sortOrder: 2,
                  },
                ],
              },
            },
            {
              title: 'Module 2: Advanced React Server Actions & Zustand Hooks',
              sortOrder: 2,
              lessons: {
                create: [
                  {
                    title: 'Lesson 3: Performing Database Actions securely using Actions',
                    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
                    content: 'A complete step-by-step masterclass covering data-fetching lifecycles, caching layers, and validating body parameters natively in NestJS and React.',
                    sortOrder: 1,
                  },
                ],
              },
            },
          ],
        },
      },
    });

    console.log(`  - Seeded Course 1: ${course1.title}`);

    // Create Quizzes for Course 1
    const quiz = await prisma.quiz.create({
      data: {
        courseId: course1.id,
        title: 'Next.js 16 Architecture & Turbopack Core Quiz',
        description: 'Verify your fundamental knowledge of Next.js 16 routing paths, server compilation models, and layout files.',
        questions: {
          create: [
            {
              questionText: 'Which compile manager in Next.js 16 handles real-time increments efficiently?',
              options: 'Webpack;Turbopack;Vite;Rollup',
              correctOptionIndex: 1, // Turbopack
            },
            {
              questionText: 'Where do you write secure backend API route endpoints in App Router?',
              options: 'src/pages/;src/app/api/;src/controllers/;src/routes/',
              correctOptionIndex: 1, // src/app/api/
            },
          ],
        },
      },
    });
    console.log(`  - Seeded Quiz: ${quiz.title}`);

    // Create Assignment for Course 1
    const assignment = await prisma.assignment.create({
      data: {
        courseId: course1.id,
        title: 'Assignment: Construct a Premium Glassmorphic Task Hub',
        description: 'Design a highly responsive project management board with light/dark theme tokens, animated active status badges, and smooth grid transitions.',
        instructions: 'Submit a PDF report walkthrough and a ZIP file with your code files. Ensure clean TypeScript variables are used throughout.',
        maxScore: 100,
      },
    });
    console.log(`  - Seeded Assignment: ${assignment.title}`);

    // 2. Seed Cohort Program Course: Enterprise API Architectures with NestJS
    const course2 = await prisma.course.create({
      data: {
        tutorId: sarahProfile.id,
        title: 'Enterprise API Architectures with NestJS and Prisma',
        description: 'Build enterprise-grade REST APIs, modular backend layers, secure guards, and realtime web-sockets with NestJS, Redis, PostgreSQL, and Prisma ORM.',
        price: 299.99,
        type: 'COHORT',
        imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=60',
        isPublished: true,
      },
    });
    console.log(`  - Seeded Course 2: ${course2.title}`);
  }

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
