# DERSOO — Global Digital Education Ecosystem
## Enterprise System Architecture Blueprint (Phase 1)

This document establishes the official enterprise-grade, startup-ready architecture blueprint for **DERSOO**, a unified, multi-sided learning marketplace and creator SaaS platform combining the core strengths of Udemy, Preply, Fiverr, LinkedIn Learning, and Upwork into a single intelligent digital education ecosystem.

---

## 1. System Architecture Overview

DERSOO is architected as an **Enterprise Monorepo** implementing a **Scalable Modular Monolith** moving toward microservices. The monorepo enforces domain boundaries, shares typed contracts between client and server, isolates reusable UI components, and optimizes developer velocity.

```mermaid
graph TD
    subgraph Apps ["Apps Layer (apps/*)"]
        Web["Next.js Web Client<br/>(web)"]
        Admin["Next.js Admin Console<br/>(admin)"]
        Mobile["React Native Expo<br/>(mobile)"]
        Docs["Docusaurus API Docs<br/>(docs)"]
    end

    subgraph Packages ["Shared Packages Layer (packages/*)"]
        UI["UI Component Library<br/>(packages/ui)"]
        Types["TypeScript Types<br/>(packages/types)"]
        Constants["Global Constants<br/>(packages/constants)"]
        Utils["Helper Utilities<br/>(packages/utils)"]
        Validation["Zod Validation Schemas<br/>(packages/validation)"]
        SDK["Typed API Client SDK<br/>(packages/sdk)"]
        Database["Prisma Schema & Client<br/>(packages/database)"]
        Config["Shared tsconfig / eslint / tailwind<br/>(packages/config)"]
    end

    subgraph Infrastructure ["Infrastructure Services"]
        PG["PostgreSQL Database<br/>(Supabase/RDS)"]
        Redis["Redis Cache & Pub/Sub"]
        S3["Object Storage<br/>(Cloudflare R2/S3)"]
        SocketIO["Real-Time WS Server"]
    end

    %% Dependencies
    Web -.-> UI
    Web -.-> Types
    Web -.-> Validation
    Web -.-> SDK
    Web -.-> Database

    Admin -.-> UI
    Admin -.-> Types
    Admin -.-> SDK
    Admin -.-> Database

    Mobile -.-> Types
    Mobile -.-> Validation
    Mobile -.-> SDK

    %% Apps to DB / Storage
    SDK ---> API["NestJS Core API<br/>(apps/api)"]
    API ---> Database
    API ---> Redis
    API ---> ObjectStorage["Cloudflare R2 / S3"]
    Database ---> PG
```

---

## 2. Enterprise Monorepo Structure

We employ npm or pnpm Workspaces managed by **Turborepo** for advanced caching, dependency graph analysis, and parallel pipeline execution.

### Directory Layout

```
dersoo/
├── apps/
│   ├── web/                    # Next.js 16+ Web Application (Student & Tutor portals)
│   ├── api/                    # NestJS Core Rest & WebSocket Server
│   ├── admin/                  # Next.js Moderation and Platform Dashboard
│   ├── mobile/                 # React Native / Expo Application
│   └── docs/                   # Architectural & Developer Documentation
│
├── packages/
│   ├── ui/                     # Design System Elements (custom Tailwind / Radix components)
│   ├── types/                  # Shareable TS Interfaces, Enums & Database DTO contracts
│   ├── constants/              # System-wide Enums, UI Strings, error codes, limits
│   ├── utils/                  # Generic logic (date conversions, math, text formatting)
│   ├── validation/             # Reusable Zod validation schemas for forms and API validation
│   ├── hooks/                  # Client-side Custom React hooks (useAuth, useSocket)
│   ├── sdk/                    # Code-generated Client SDK wrapping React Query
│   ├── database/               # Prisma Database Schemas, Migrations & Prisma Client exports
│   └── config/                 # Monorepo configuration profiles (ESLint, TSConfig, Tailwind)
│
├── infrastructure/             # Docker, CI/CD, Kubernetes manifests, terraform scripts
├── tools/                      # Workspace utility scripts, codegen engines, seeders
└── tests/                      # Global end-to-end integration test suites
```

> [!NOTE]
> All shared code in `packages/*` is compiled on-demand using TSUp or referenced via TypeScript Project References (`tsconfig.json` paths) to allow instant hot-reload and avoid compilation bottlenecks during development.

---

## 3. Frontend Architecture (Next.js App Router)

The main frontend portal (`apps/web`) is structured using a **Feature-Based Modular Architecture**. Feature directories inside `modules/` encapsulate components, stores, API hooks, and types for a specific business domain.

### Directory Structure

```
apps/web/src/
├── app/                        # Next.js App Router root layouts, loading states, and page wrappers
│   ├── (auth)/                 # Group for authentication routes (/login, /register)
│   ├── (dashboard)/            # Group for authenticated dashboards
│   │   ├── student/            # Student portal pages (/dashboard/student)
│   │   └── tutor/              # Tutor portal pages (/dashboard/tutor)
│   ├── layout.tsx              # Root Layout (Providers, HTML wrapper)
│   └── page.tsx                # Main Landing Page
│
├── modules/                    # Feature modules (Strictly isolated domain contexts)
│   ├── auth/                   # Authentication & Authorization UI domain
│   │   ├── components/         # Module-specific UI (LoginForm, RegisterCard, AuthGuard)
│   │   ├── hooks/              # Custom feature hooks (useSession, useMFASetup)
│   │   ├── services/           # Authentication API calls
│   │   ├── store/              # Zustand Auth store
│   │   ├── types/              # Domain-specific TS types
│   │   └── validation/         # Zod schemas (Login form validation)
│   ├── courses/                # Courses Management domain
│   ├── bookings/               # Booking & Calendar Scheduling domain
│   └── chat/                   # Live Realtime Messaging domain
│
├── components/                 # Global UI layout & generic components
│   ├── ui/                     # Reusable ShadCN primitive wrappers (Button, Dialog, Input)
│   ├── feedback/               # Loaders, skeleton components, empty states
│   └── layouts/                # Shared shell frames (Header, Footer, StudentSidebar, TutorSidebar)
│
├── services/                   # Global API SDK instances, Axios wrappers
├── store/                      # Global app states (UI, theme, notification overlay)
├── hooks/                      # Global React hooks (useMediaQuery, useLocalStorage)
├── providers/                  # Application wrappers (QueryClientProvider, ThemeProvider, ToastProvider)
├── lib/                        # Configuration initializations (Apollo client, Socket.io client, etc.)
├── utils/                      # UI helpers (CSS merger, string formatters)
├── types/                      # Global web-specific types
├── constants/                  # Localized constants and site configs
├── styles/                     # Tailwind globals, animations, utility layers
└── config/                     # Next.js configurations, metadata configurations
```

---

## 4. Backend Modular Architecture (NestJS)

The backend (`apps/api`) follows **Domain-Driven Design (DDD)** and the core NestJS modular architecture. Dependency Injection (DI) manages decoupled modules, with a dedicated repository pattern shielding controllers from the raw ORM layer.

```mermaid
flowchart TD
    Request([HTTP Request / WebSocket]) --> Guard[Auth / Role Guard]
    Guard --> Interceptor[Logging / Validation Interceptor]
    Interceptor --> Controller[NestJS Controller / Gateway]
    Controller --> DTO[DTO Validation / class-validator]
    DTO --> Service[NestJS Service - Business Logic]
    Service --> Repository[NestJS Repository - DB queries]
    Repository --> Prisma[Prisma ORM Client]
    Prisma --> DB[(PostgreSQL)]
```

### Directory Structure

```
apps/api/src/
├── config/                     # Environment validation using @nestjs/config and Joi
├── common/                     # Global utilities shared across all NestJS modules
│   ├── decorators/             # Custom NestJS decorators (@CurrentUser, @Roles)
│   ├── filters/                # Exception filters (HttpExceptionFilter, PrismaExceptionFilter)
│   ├── guards/                 # JWT Auth and Role-Based Access Control guards
│   ├── interceptors/           # Standardized API response formatters, logging interceptors
│   ├── middlewares/            # Rate-limiting, secure headers (Helmet), CORS configurations
│   └── pipes/                  # Custom validation and parse pipes
│
├── prisma/                     # Central Prisma module and PrismaService client exporter
│
├── modules/                    # Feature modules encapsulating core business domains
│   ├── auth/                   # JWT processing, Refresh tokens, Email/MFA logics
│   │   ├── controllers/        # REST route definitions
│   │   ├── services/           # Business logic (Token generation, validation)
│   │   ├── repositories/       # Interface with PostgreSQL database for users
│   │   ├── dto/                # Request validation contracts (LoginDto, RegisterDto)
│   │   ├── entities/           # TypeScript representation of DB models
│   │   ├── interfaces/         # Business domain interfaces
│   │   └── module.ts           # Decoupled NestJS AuthModule configuration
│   ├── users/                  # User records and profiles
│   ├── tutors/                 # Tutor profile expansions, verification processes
│   ├── courses/                # Courses publishing, modules and lessons endpoints
│   ├── bookings/               # Appointment setting, slot reservations, calendar sync
│   └── chat/                   # Conversation rooms, message archiving, socket interfaces
│
├── gateways/                   # WebSocket gateway definitions (Socket.IO event managers)
│   ├── chat.gateway.ts         # Real-time message exchange gateway
│   ├── booking.gateway.ts      # Live notification & session confirmation gateway
│   └── base.gateway.ts         # Redis connection, user state manager, socket authentication
│
├── jobs/                       # Cron jobs and queue worker configurations (BullMQ)
│   └── reminders.processor.ts  # Automated booking slot reminder emails scheduler
│
├── integrations/               # External APIs integrations (Stripe, Zoom, AWS S3)
└── main.ts                     # Application bootstrapping, security middlewares loading, CORS, versioning
```

---

## 5. Database Schema & Relations (Prisma & PostgreSQL)

The database layers are modularized to handle hundreds of thousands of users and complex marketplace transactions, utilizing Prisma schemas to separate physical tables and enforce clean relationships.

### Prisma Schema Mapping Structure

```
packages/database/schema/
├── auth.prisma                 # User Credentials, Verification Codes, Sessions
├── users.prisma                # Core User profiles, student details, meta parameters
├── tutors.prisma               # Tutor-specific certifications, hourly rates, custom availability
├── courses.prisma              # Course meta, lessons, media chapters, quiz records
├── bookings.prisma             # Slot bookings, timezone offsets, completion milestones
├── chat.prisma                 # Message logs, room participants details
└── payments.prisma             # Commission models, payout logs, subscription states
```

### Relational Database Schema Model

```mermaid
erDiagram
    User {
        String id PK
        String email UK
        String passwordHash
        String name
        Role role "STUDENT | TUTOR | ADMIN | MODERATOR"
        Boolean isVerified
        DateTime createdAt
    }

    TutorProfile {
        String id PK
        String userId FK "One-to-One with User"
        String headline
        String bio
        Decimal hourlyRate
        String skills "JSON Array"
        Boolean isApproved
    }

    Course {
        String id PK
        String tutorId FK "Many-to-One with TutorProfile"
        String title
        String description
        Decimal price
        Boolean isPublished
        DateTime createdAt
    }

    Chapter {
        String id PK
        String courseId FK "Many-to-One with Course"
        String title
        Int sortOrder
    }

    Lesson {
        String id PK
        String chapterId FK "Many-to-One with Chapter"
        String title
        String videoUrl
        String content
        Int sortOrder
    }

    Booking {
        String id PK
        String studentId FK "Many-to-One with User"
        String tutorId FK "Many-to-One with TutorProfile"
        DateTime startTime
        DateTime endTime
        BookingStatus status "PENDING | CONFIRMED | COMPLETED | CANCELLED"
        DateTime createdAt
    }

    Conversation {
        String id PK
        DateTime createdAt
    }

    Participant {
        String id PK
        String conversationId FK "Many-to-One with Conversation"
        String userId FK "Many-to-One with User"
    }

    Message {
        String id PK
        String conversationId FK "Many-to-One with Conversation"
        String senderId FK "Many-to-One with User"
        String content
        DateTime createdAt
    }

    User ||--|| TutorProfile : "has profile"
    User ||--o{ Booking : "books sessions"
    TutorProfile ||--o{ Booking : "receives bookings"
    TutorProfile ||--o{ Course : "authors"
    Course ||--o{ Chapter : "contains"
    Chapter ||--o{ Lesson : "contains"
    Conversation ||--o{ Participant : "has"
    User ||--o{ Participant : "belongs to"
    Conversation ||--o{ Message : "contains"
    User ||--o{ Message : "sends"
```

---

## 6. Role-Based Access Control (RBAC) System

DERSOO implements a comprehensive RBAC paradigm at both API (NestJS Guard layer) and UI (Next.js route protection and conditional component rendering).

### User Roles & Permissions Matrix

| Module | Feature | Student | Tutor | Moderator | Admin |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Auth** | Login, Update Profile, Reset Password | ✅ | ✅ | ✅ | ✅ |
| **Tutor Profile**| Edit Bio, Set Rates, Set Availability | ❌ | ✅ | ❌ | ✅ |
| **Courses** | View, Enroll, Purchase, Review | ✅ | ✅ | ✅ | ✅ |
| **Courses** | Create, Publish Chapters, Set Pricing | ❌ | ✅ | ❌ | ✅ |
| **Bookings** | Schedule Lesson, Reschedule, Cancel | ✅ | ✅ | ❌ | ✅ |
| **Realtime Chat**| Exchange Messages, Send Files | ✅ | ✅ | ✅ | ✅ |
| **Moderation** | Flag courses, Suspend profiles, Moderate chat | ❌ | ❌ | ✅ | ✅ |
| **Finances** | Set platform fee, configure payment methods | ❌ | ❌ | ❌ | ✅ |

### NestJS RBAC Implementation Pattern

```typescript
// apps/api/src/common/decorators/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
export enum UserRole {
  STUDENT = 'STUDENT',
  TUTOR = 'TUTOR',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
}
export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

// apps/api/src/common/guards/roles.guard.ts
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole, ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles) {
      return true;
    }
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role === role);
  }
}
```

---

## 7. Scalable Realtime Architecture

To handle massive volume real-time chat, screen-sharing hooks, presence states, and lesson slot updates, Socket.IO is decoupled from REST node processes and backed by a Redis pub/sub mechanism to support horizontal scalability.

```mermaid
sequenceDiagram
    participant ClientA as Student Client (WS)
    participant Server1 as API Node 1 (NestJS)
    participant Redis as Redis Pub/Sub Cluster
    participant Server2 as API Node 2 (NestJS)
    participant ClientB as Tutor Client (WS)

    ClientA->>Server1: Send Message ("Hello Tutor") via Socket
    Server1->>Redis: Publish Message to room channel "chat:conv_id"
    Redis-->>Server1: Propagate to subbed servers
    Redis-->>Server2: Propagate to subbed servers
    Server2->>ClientB: Push Message Event via local connection
```

### Key Scaling Strategies:
1. **Sticky Sessions**: Employs Nginx or Cloudflare sticky routing rules based on IP/cookie to keep WebSocket handshakes persistent.
2. **WebSocket Adapter**: Initializes `@socket.io/redis-adapter` in the NestJS bootstrapping layer, connecting to a Redis replication set.
3. **Optimized Payloads**: Transmits binary-friendly compact JSON structs, stripping heavy user profiles. Heavy data changes trigger small notifications that push the client to execute a lightweight REST fetch.

---

## 8. Unified API Architecture

The system utilizes an enterprise-grade REST architecture with global exception translation, input sanitation, and version-ready patterns.

### Global API Standards
- **API Versioning**: Prefix URL path with version keys: `/api/v1/courses`, `/api/v2/chat`.
- **Input Validation**: Central validation pipe utilising `class-validator` and `class-transformer` to strip raw body attributes not listed in DTOs.
- **Unified Standardized JSON Responses**:
  
  ```json
  // Success Response Format
  {
    "success": true,
    "timestamp": "2026-05-18T09:40:00.000Z",
    "data": {
      "id": "course_98b50e2ddc99",
      "title": "Mastering Advanced NestJS SaaS Architectures"
    }
  }

  // Error Response Format
  {
    "success": false,
    "timestamp": "2026-05-18T09:40:00.000Z",
    "error": {
      "code": "BAD_REQUEST",
      "message": "Resource validations failed",
      "details": [
        "price must be greater than or equal to 0"
      ]
    }
  }
  ```

---

## 9. Containerization & Docker Setup

We provide production and local development Docker architecture profiles to ensure environmental consistency across coding, staging, and deployment lifecycles.

### Docker Compose Multi-Container Orchestration (`docker-compose.yml`)

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: dersoo_postgres
    environment:
      POSTGRES_DB: dersoo_db
      POSTGRES_USER: dersoo_admin
      POSTGRES_PASSWORD: supersecure_db_password
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - dersoo_network

  redis:
    image: redis:7-alpine
    container_name: dersoo_redis
    command: redis-server --appendonly yes --requirepass supersecure_redis_password
    ports:
      - "6379:6379"
    volumes:
      - redisdata:/data
    networks:
      - dersoo_network

  api:
    build:
      context: .
      dockerfile: ./infrastructure/docker/api.Dockerfile
    container_name: dersoo_api
    environment:
      - DATABASE_URL=postgresql://dersoo_admin:supersecure_db_password@postgres:5432/dersoo_db?schema=public
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - REDIS_PASSWORD=supersecure_redis_password
      - JWT_SECRET=super_secure_jwt_secret_token
    ports:
      - "4000:4000"
    depends_on:
      - postgres
      - redis
    networks:
      - dersoo_network

  web:
    build:
      context: .
      dockerfile: ./infrastructure/docker/web.Dockerfile
    container_name: dersoo_web
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
      - NEXT_PUBLIC_WS_URL=http://localhost:4000
    ports:
      - "3000:3000"
    depends_on:
      - api
    networks:
      - dersoo_network

volumes:
  pgdata:
  redisdata:

networks:
  dersoo_network:
    driver: bridge
```

---

## 10. Enterprise CI/CD Pipeline

We employ GitHub Actions to automate linting, verification, building, and deploying the codebase safely.

```mermaid
graph LR
    Push([Git Push / PR]) --> LintCheck[Lint & Prettier Check]
    LintCheck --> TSVerify[TypeScript Verification]
    TSVerify --> UnitTests[Run Unit & Integration Tests]
    UnitTests --> BuildImages[Build & Cache Docker Images]
    BuildImages --> DevEnv[Deploy to Staging / Vercel Web & ECS Api]
    DevEnv --> HealthChecks[Automated Smoke Tests & Health Checks]
    HealthChecks --> ProdDeploy[Manual Approved Production Release]
```

---

## 11. Global SaaS Infrastructure Planning

To ensure 99.99% system uptime, sub-300ms global API latency, and bulletproof security, DERSOO adopts a cloud-native globally distributed system layout.

```mermaid
graph TD
    UserClient[User / Client Application] --> Cloudflare[Cloudflare WAF / DNS / CDN]
    Cloudflare --> Vercel[Vercel Serverless Edge<br/>Next.js Web Client]
    Cloudflare --> NLB[Network Load Balancer]
    NLB --> ECS[AWS ECS Fargate Cluster<br/>API NestJS Container Node instances]
    ECS --> Supabase[(Supabase PostgreSQL Cluster<br/>Multi-AZ replication)]
    ECS --> Upstash[(Upstash Serverless Redis<br/>Cache / Queue)]
    ECS --> CloudflareR2[(Cloudflare R2 Storage<br/>Course Videos / Static resources)]
```

### Key Technical Specs:
- **Tenant Isolation**: Shared Database with Logical Partitioning (RLS / Row-Level Security enabled at Postgres layer via Supabase). Custom tenant identification codes indexed on users and related business tables.
- **Cache Offloader**: Cache intensive endpoint objects (Tutor listings, public courses, landing metrics) in local NestJS Memory cache or share it globally across Redis instances with a sliding TTL (Time-To-Live).
- **Video Storage & CDN**: Educational recordings and course media uploads are directed to Cloudflare R2 (S3-compatible, zero-egress fee model) and delivered using Cloudflare CDN with pre-signed authorization tokens to prevent unauthorized downloads.

---

## 12. UI/UX Design System Specification

DERSOO is styled with rich, state-of-the-art modern SaaS aesthetics. The design focuses on clean lines, high-contrast typography, interactive micro-animations, glassmorphic overlays, and a sophisticated color palette inspired by Stripe, Linear, and Vercel.

### 12.1 Primary Foundational Tokens

#### Harmonious Color Palette
We avoid generic web-palette colors and construct tailormade, premium HSL color ranges configured for both Light and Dark modes.

```css
:root {
  /* Premium Navy/Slate Dark Slate Slate Theme */
  --background: 220 33% 98%;
  --foreground: 224 71.4% 4.1%;
  
  --card: 0 0% 100%;
  --card-foreground: 224 71.4% 4.1%;
  
  --popover: 0 0% 100%;
  --popover-foreground: 224 71.4% 4.1%;
  
  /* Vibrant Deep Violet Accent Color */
  --primary: 263.4 70% 50.4%;
  --primary-foreground: 210 20% 98%;
  
  /* Supporting Warm Teal Secondary Color */
  --secondary: 173.4 80% 40%;
  --secondary-foreground: 210 20% 98%;
  
  --muted: 220 14.3% 95.9%;
  --muted-foreground: 220 8.9% 46.1%;
  
  --accent: 262 80% 96%;
  --accent-foreground: 263.4 70% 50.4%;
  
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 20% 98%;
  
  --border: 220 13% 91%;
  --input: 220 13% 91%;
  --ring: 263.4 70% 50.4%;
  
  --radius: 0.75rem; /* Modern rounded sleek edges */
}

.dark {
  --background: 224 71.4% 4.1%;
  --foreground: 210 20% 98%;
  
  --card: 224 71.4% 6%;
  --card-foreground: 210 20% 98%;
  
  --popover: 224 71.4% 4.1%;
  --popover-foreground: 210 20% 98%;
  
  --primary: 263.4 70% 50.4%;
  --primary-foreground: 210 20% 98%;
  
  --secondary: 173.4 80% 45%;
  --secondary-foreground: 210 20% 98%;
  
  --muted: 224 71.4% 12%;
  --muted-foreground: 217.9 10.6% 64.9%;
  
  --accent: 263 30% 15%;
  --accent-foreground: 210 20% 98%;
  
  --destructive: 0 62.8% 30.6%;
  --destructive-foreground: 210 20% 98%;
  
  --border: 224 71.4% 12%;
  --input: 224 71.4% 12%;
  --ring: 263.4 70% 50.4%;
}
```

#### Typography
- **Primary Font**: **Outfit** or **Inter** (via Google Fonts or locally hosted next/font/google to optimize CLS).
- **Secondary Font (Monospace)**: **Fira Code** for displaying code blocks, pricing panels, and numerical analysis dashboards.

#### Spacing, Grids & Layout Boundaries
- **Container Sizing**: Restrained dashboard content wrapper to `max-w-7xl` or custom `2xl` grid alignments with `px-6` standard offset padding.
- **Sidebar Dimension**: Left navigation panel locked to `w-64` with clean micro-collapses converting it to `w-16`.

#### Rounded Edges & Glassmorphic Shadows
- **Borders & Corners**: Premium UI inputs and action wrappers specify `rounded-xl` (`12px`) or `rounded-2xl` (`16px`) with fine `1px` borders.
- **Borders Styles**: Subtly semi-transparent borders: `border-black/5` in light mode and `border-white/5` in dark mode.
- **Shadows & Overlays**: Light mode implements soft `shadow-md shadow-slate-200/50` or standard hover lifting `hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 ease-out`. Dark mode utilizes sleek dark backdrop filters: `backdrop-blur-md bg-black/40`.

---

## 13. System Development Roadmap (Phases 1 - 6)

```mermaid
gantt
    title DERSOO Enterprise Implementation Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1
    System Design & Planning           :active, p1, 2026-05-18, 5d
    section Phase 2
    Monorepo & Multi-Auth setup        :        p2, after p1, 10d
    section Phase 3
    Tutor Marketplace & Profiling      :        p3, after p2, 12d
    section Phase 4
    Course Builder & Publishing        :        p4, after p3, 15d
    section Phase 5
    Scheduling & Bookings Engine       :        p5, after p4, 10d
    section Phase 6
    Real-time Chat & Notifications     :        p6, after p5, 8d
```

### Implementation Milestone Goals

#### Phase 1: Architectural System Design (Current)
*  Establish enterprise monorepo workspace patterns.
*  Model high-efficiency PostgreSQL database schema.
*  Formalize authorization mechanisms, RBAC protocols, real-time sync systems.
*  Define modern UI design system specifications.

#### Phase 2: Core Foundation & Secure Auth Ecosystem
*  Launch Turborepo, configure `packages/ui` with Tailwind, prepare `packages/database` with Prisma.
*  Build NestJS auth controller endpoints (Registration, Login, Refresh JWT, Passwords Resets).
*  Setup Next.js dashboard wrappers, global providers, state stores (Zustand, QueryClient).
*  Implement multi-role login interface (Student/Tutor/Admin).

#### Phase 3: Tutor Marketplace & Profiling System
*  Construct a detailed search dashboard with multi-criteria filtering (skills, hourly rates, availability, ratings).
*  Implement professional profile setups including media cards (intro videos), skills tags, slot settings.
*  Establish moderator profiles approval dashboards.

#### Phase 4: Course Builder & Marketplace Platform
*  Develop NestJS courses publishing module (Courses metadata, Chapters, Lessons uploads).
*  Construct frontend course builder UI with drag-and-drop hierarchy sorter.
*  Provide student media courses viewer player with automatic progress logs tracking.

#### Phase 5: Booking, Scheduling & Slot Reservations Engine
*  Design database-backed availability manager with dynamic timezone offsets.
*  Develop booking scheduler dialog interface for students.
*  Build notification flows for tutors allowing simple Accept/Reject flags with calendar sync.

#### Phase 6: Real-time Messaging & Instant Notifications
*  Initialize NestJS WebSockets gateway using Redis adapters.
*  Construct responsive sliding chat drawers, live status lights, typing feedback animations.
*  Provide instant web push notification alarms for messages and bookings.
