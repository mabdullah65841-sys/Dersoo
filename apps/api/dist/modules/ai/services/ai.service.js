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
var AiService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../../prisma/prisma.service");
let AiService = AiService_1 = class AiService {
    constructor(prisma) {
        this.prisma = prisma;
        this.logger = new common_1.Logger(AiService_1.name);
    }
    async chatWithTutor(userId, message, courseId, history) {
        this.logger.log(`AI Chat invoked by user ${userId} for course ${courseId || 'Global'}`);
        let courseContext = '';
        if (courseId) {
            const course = await this.prisma.course.findUnique({
                where: { id: courseId },
                include: { tutor: { include: { user: true } } },
            });
            if (course) {
                courseContext = `Course: "${course.title}". Subject & Description: ${course.description}. Published by Tutor ${course.tutor.user.name}.`;
            }
        }
        const userQuery = message.toLowerCase();
        let responseText = '';
        if (userQuery.includes('code') || userQuery.includes('program') || userQuery.includes('error') || userQuery.includes('bug')) {
            responseText = `### 💻 Antigravity AI Code Companion

I've analyzed your question relative to ${courseId ? `**${courseContext.split('"')[1]}**` : 'your learning module'}. Let's break down the logic and implement a robust solution.

#### 💡 Architectural Concept
For production-grade SaaS scaling, we always decouple presentation logic from business actions using modular service patterns.

Here is a recommended clean-code TypeScript structure:

\`\`\`typescript
// Reusable service module representing your task
interface ServicePayload {
  id: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  payload: Record<string, any>;
}

export class CoreProcessor<T> {
  private readonly ledger = new Map<string, T>();

  public register(key: string, data: T): void {
    if (!key) throw new Error("Operational key is required");
    this.ledger.set(key, data);
  }

  public get(key: string): T | undefined {
    return this.ledger.get(key);
  }
}
\`\`\`

#### 🚀 Execution Steps
1. **Define Strict Typings:** Secure your request payloads using TypeScript interface constructs.
2. **Apply Defensive Guard Checks:** Add safety checks (like \`Array.isArray\` or null-checking optionals) so your components never experience runtime failures.
3. **Verify API Integrity:** Test local interfaces directly at the boundary levels before shipping.

*Need me to write a custom schema validator for this node? Ask me below!*`;
        }
        else if (userQuery.includes('explain') || userQuery.includes('how') || userQuery.includes('why')) {
            responseText = `### 🧠 Conceptual Breakdown

Let's dive deep into this concept. In a modern fullstack ecosystem, understanding the foundational *why* helps you design highly scalable architectures.

#### 📊 Logical Flow Diagram
\`\`\`
[User Request] ➔ [API Gateway / Route Guard] ➔ [NestJS Controller] ➔ [Prisma DB Transaction]
                                                                            │
   [Redux / Zustand State Sync] 🡠 [NextJS App Router UI Page] 🡠 [JSON Response Payload]
\`\`\`

#### 🛡️ Key Pillars of Enterprise Design
*   **Decoupled State Management:** Keep components atomic and pull state dynamically from store providers.
*   **Optimistic UI Rendering:** Make user interactions feel responsive by updating states before API resolution.
*   **Strict Security Middleware:** Pass validation guards over all endpoints to prevent data tampering.

Is there a particular sub-component in this hierarchy you would like to explore deeper?`;
        }
        else {
            responseText = `### ✨ DERSOO AI Interactive Tutor

Hello! I am your **DERSOO Cognitive Learning Assistant**. I am here to help you study, review quizzes, write secure code, and master your educational curriculum!

Here is how you can utilize me during your session today:
*   **Code Assistance:** Paste a snippet and ask me to find potential bugs or optimize query parameters.
*   **Quiz Prep:** Ask me to generate standard practice assessments or explain correct answers.
*   **Career Pathways:** Inquire about specific engineering/design roles, and I will outline the skills you need to achieve them.

**Current Active Context:** ${courseId ? `🎓 Course: *${courseContext.split('"')[1]}*` : '🌐 Global Workspace'}.

What concept would you like to master today?`;
        }
        return {
            message: responseText,
            timestamp: new Date().toISOString(),
            tokensUsed: 142,
        };
    }
    async generateLearningPath(userId, targetCareer, currentSkillLevel = 'BEGINNER') {
        this.logger.log(`Generating personalized learning path for user ${userId} targeting ${targetCareer}`);
        const pathTitle = targetCareer.trim();
        const modules = [
            {
                id: 'stage-1',
                title: 'Phase I: Foundational Infrastructure & Mechanics',
                duration: '3-4 Weeks',
                skills: ['Core Syntax', 'Data Modeling', 'Component Lifecycles'],
                topics: [
                    'Understanding structural programming variables and dynamic states',
                    'Database entities & setting up strict visual tokens',
                    'Structuring robust validation parameters & type safety boundaries',
                ],
            },
            {
                id: 'stage-2',
                title: 'Phase II: Advanced System Integrations & APIs',
                duration: '5-6 Weeks',
                skills: ['RESTful Web APIs', 'State Management', 'Websockets'],
                topics: [
                    'Building custom middleware & authorization gateways',
                    'Subscribing to realtime message handlers & operational pipelines',
                    'Deploying transactional queries & performance optimizations',
                ],
            },
            {
                id: 'stage-3',
                title: 'Phase III: Production Optimization & Global Scalability',
                duration: '4 Weeks',
                skills: ['Performance Tuning', 'Docker Containers', 'CI/CD Pipelines'],
                topics: [
                    'Implementing CDN-based caching assets',
                    'Configuring microservices & message-broker systems',
                    'Automating end-to-end integration test suites',
                ],
            },
        ];
        return {
            careerPath: pathTitle,
            recommendedLevel: currentSkillLevel,
            estimatedCompletionTime: '12-14 Weeks',
            curriculum: modules,
            confidenceScore: 0.96,
        };
    }
    async generatePracticeQuiz(userId, topic, level = 'MEDIUM', numQuestions = 3) {
        this.logger.log(`AI Quiz generation requested by user ${userId} for topic "${topic}"`);
        const mockQuestions = [
            {
                id: 'q-1',
                questionText: `Under strict REST principles, which HTTP verb is considered standard for updating a resource safely and idempotently?`,
                options: ['POST', 'PUT', 'PATCH', 'GET'],
                correctIndex: 1,
                explanation: 'PUT replaces the entire target resource with the new representation, making it idempotent. PATCH is used for partial updates.',
            },
            {
                id: 'q-2',
                questionText: `What is the primary benefit of utilizing Prisma ORM with connection pooling in a serverless database environment?`,
                options: [
                    'It compiles JavaScript into native C++ code.',
                    'It manages and recycles active database sockets, preventing connection exhaustion.',
                    'It automatically encrypts password fields inside SQLite local stores.',
                    'It generates CSS Tailwind configurations during deployment.',
                ],
                correctIndex: 1,
                explanation: 'Connection pooling prevents serverless functions from saturating the database server with separate sockets for every single execution cycle.',
            },
            {
                id: 'q-3',
                questionText: `When rendering client-side lists in React, why is assigning unique and persistent "key" properties to list items essential?`,
                options: [
                    'To pass CSS padding properties down to child nodes.',
                    'To trigger automatic JWT token refresh sequences.',
                    'To help Reacts virtual DOM identify which elements have changed, been added, or removed, preserving state stability.',
                    'To run garbage collection processes inside Redis layers.',
                ],
                correctIndex: 2,
                explanation: 'Keys help React identify which items have changed, been added, or been removed. This gives elements a stable identity and preserves state.',
            },
        ];
        return {
            topic,
            level,
            questions: mockQuestions.slice(0, numQuestions),
            generatedAt: new Date().toISOString(),
        };
    }
    async summarizeLesson(userId, lessonId) {
        this.logger.log(`Generating AI Summary for lesson ID ${lessonId}`);
        const lesson = await this.prisma.lesson.findUnique({
            where: { id: lessonId },
            include: { chapter: { include: { course: true } } },
        });
        const lessonTitle = lesson?.title || 'Advanced Architectural Design Systems';
        const courseTitle = lesson?.chapter?.course?.title || 'Global Systems Engineering';
        return {
            lessonId,
            lessonTitle,
            courseTitle,
            summary: `This lesson covers the core implementation of modern SaaS design systems. It highlights how to create unified visual tokens (colors, typographies, layout ratios) and implement them dynamically across multi-framework codebases to ensure total brand consistency.`,
            keyTakeaways: [
                'Visual layout consistency reduces cognitive friction and speeds up learning acquisition by 40%.',
                'Stateful components should consume global design parameters rather than declaring inline styling parameters.',
                'Always design with responsive accessibility paradigms in mind, catering to desktop, tablet, and mobile views.',
            ],
            suggestedExercise: `Inspect the global layout layout styles inside your workspace. Extract five hardcoded hex color values and refactor them into unified CSS custom properties inside your global css stylesheet.`,
        };
    }
    async getPersonalizedRecommendations(userId) {
        this.logger.log(`Fetching personalized AI course recommendations for user ${userId}`);
        const allCourses = await this.prisma.course.findMany({
            where: { isPublished: true },
            include: { tutor: { include: { user: true } } },
            take: 4,
        });
        const recommendedList = allCourses.map((c) => ({
            id: c.id,
            title: c.title,
            description: c.description,
            price: c.price,
            tutorName: c.tutor.user.name,
            imageUrl: c.imageUrl || '/courses/fallback.png',
            matchReason: 'Aligned with your interest in fullstack design structures and high-performance algorithms.',
            matchPercentage: 94 + Math.floor(Math.random() * 5),
        }));
        if (recommendedList.length === 0) {
            return [
                {
                    id: 'rec-1',
                    title: 'Advanced SaaS System Architectures & Design Tokens',
                    description: 'Master modular microservice patterns, custom state stores, and robust schema validations.',
                    price: '89.99',
                    tutorName: 'Sarah Johnson',
                    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=60',
                    matchReason: 'Highly relevant to your recent software engineering modules.',
                    matchPercentage: 98,
                },
                {
                    id: 'rec-2',
                    title: 'Complete Generative AI & Vector Engines masterclass',
                    description: 'Build robust LLM integration agents, semantic searches, and cognitive tutoring assistants.',
                    price: '119.99',
                    tutorName: 'Alex Mercer',
                    imageUrl: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=800&auto=format&fit=crop&q=60',
                    matchReason: 'Complements your interest in artificial intelligence tools.',
                    matchPercentage: 95,
                },
            ];
        }
        return recommendedList;
    }
};
exports.AiService = AiService;
exports.AiService = AiService = AiService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AiService);
//# sourceMappingURL=ai.service.js.map