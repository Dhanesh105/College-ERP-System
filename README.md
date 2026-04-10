# 🎓 College Management ERP System

> A production-ready, full-stack college management platform built with Next.js 14, Prisma, PostgreSQL, and Tailwind CSS.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Database Setup](#-database-setup)
- [Demo Credentials](#-demo-credentials)
- [Architecture](#-architecture)
- [API Reference](#-api-reference)
- [Deployment](#-deployment)

---

## ✨ Features

### 👨‍💼 Admin Portal
- **Dashboard Analytics** — Real-time metrics: students, teachers, courses, attendance rates, fee collection
- **Student Management** — Full CRUD: profiles, enrollment, status tracking, document uploads
- **Teacher Management** — Faculty profiles, department assignments, workload tracking
- **Department Management** — Create departments, assign HODs, manage batches
- **Course Catalog** — Course creation, credit management, teacher assignment
- **Attendance Monitoring** — College-wide overview, low-attendance alerts, department comparisons
- **Fee Management** — Fee structure setup, payment tracking, receipt generation

### 👨‍🏫 Teacher Portal
- **Mark Attendance** — Bulk attendance with one-click present/absent/late/excused
- **Grade Entry** — Internal + external marks with auto GPA calculation
- **Timetable View** — Visual weekly grid with room numbers and batch info
- **Student List** — View students in assigned courses with attendance history

### 🎓 Student Portal
- **Profile Dashboard** — Personal info, academic details, documents
- **View Grades** — Semester-wise results with GPA/CGPA calculation
- **Track Attendance** — Course-wise and monthly attendance trends
- **Timetable** — View personal class schedule

### 🔒 Core System
- **Role-Based Access Control (RBAC)** — SUPER_ADMIN, ADMIN, TEACHER, STUDENT
- **Secure Authentication** — NextAuth.js with JWT sessions and bcrypt password hashing
- **Route Protection** — Middleware enforces role-based page access
- **Audit Logging** — Every critical action is logged with old/new values
- **Notification System** — Low attendance alerts, result publishing notices
- **Conflict-Free Timetable** — Automatic detection of teacher/room/batch conflicts

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | Next.js 14 (App Router, Server Components, Server Actions) |
| **Authentication** | NextAuth.js 4 (Credentials Provider + JWT) |
| **Database** | PostgreSQL (via Prisma ORM) |
| **Styling** | Tailwind CSS + Radix UI + Shadcn Design System |
| **Language** | TypeScript (strict mode) |
| **Validation** | Zod (server-side schema validation) |
| **Icons** | Lucide React |

---

## 📂 Project Structure

```
erp-college-management/
├── prisma/
│   ├── schema.prisma          # 20+ models (Users, Students, Grades, Attendance, Fees...)
│   └── seed.ts                # Full demo data (departments, courses, students, teachers)
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx            # Login with email/password
│   │   │   └── register/page.tsx         # Registration with role selection
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                # Session-aware wrapper (redirects if not logged in)
│   │   │   ├── admin/
│   │   │   │   ├── analytics/page.tsx    # Dashboard with KPIs and charts
│   │   │   │   ├── students/page.tsx     # Student CRUD with search/filter
│   │   │   │   ├── teachers/page.tsx     # Teacher management
│   │   │   │   ├── departments/page.tsx  # Department overview
│   │   │   │   ├── courses/page.tsx      # Course catalog
│   │   │   │   └── attendance/page.tsx   # College-wide attendance monitoring
│   │   │   ├── teacher/
│   │   │   │   ├── attendance/page.tsx   # Bulk attendance marking
│   │   │   │   ├── grades/page.tsx       # Grade entry with auto-calculation
│   │   │   │   └── timetable/page.tsx    # Visual timetable grid
│   │   │   └── student/
│   │   │       ├── profile/page.tsx      # Student dashboard
│   │   │       ├── grades/page.tsx       # View published grades
│   │   │       └── attendance/page.tsx   # Track personal attendance
│   │   └── api/auth/[...nextauth]/route.ts
│   ├── components/
│   │   ├── layout/dashboard-layout.tsx   # Sidebar header, navigation, user menu
│   │   └── ui/                           # Shadcn-style primitives (Button, Input, Dialog...)
│   ├── hooks/index.ts                    # useDebounce, useMediaQuery, useAttendanceCalculator...
│   ├── lib/
│   │   ├── auth.ts                       # NextAuth configuration + JWT callbacks
│   │   ├── prisma.ts                     # Singleton Prisma client
│   │   └── utils.ts                      # cn() utility
│   ├── middleware.ts                     # Role-based route protection
│   ├── server/actions/                   # Server Actions (mutate data)
│   │   ├── analytics.ts                  # Dashboard data aggregation
│   │   ├── attendance.ts                 # Attendance marking + low-attendance alerts
│   │   ├── auth.ts                       # Login, Register, Password management
│   │   ├── department.ts                 # Department, Course, Batch CRUD
│   │   ├── grades.ts                     # Grade entry, publishing, transcripts
│   │   ├── student.ts                    # Student CRUD with search/filtering
│   │   └── timetable.ts                  # Timetable scheduling + conflict detection
│   ├── types/index.ts                    # 30+ TypeScript interfaces
│   └── utils/grading.ts                  # GPA/CGPA calculator, grading scales
├── public/
├── .gitignore
├── .env.example                          # Environment template
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ (or Docker)
- npm / yarn / pnpm

### 1. Clone and Install
```bash
cd erp-college-management
npm install
```

### 2. Environment Setup
Copy `.env.example` to `.env.local` and update the values:
```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/college_erp"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-a-random-string-here"
```

Generate your secret:
```bash
openssl rand -base64 32
```

### 3. Database Setup
```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (creates tables)
npx prisma db push

# Seed with demo data (departments, courses, students, teachers, attendance, grades)
npx prisma db seed
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with the demo credentials below.

---

## 👤 Demo Credentials

| Role | Email | Password | Dashboard |
|------|-------|----------|-----------|
| Super Admin | `superadmin@college.edu` | `admin123` | /admin/analytics |
| Admin | `admin@college.edu` | `admin123` | /admin/analytics |
| Teacher | `alice@college.edu` | `teacher123` | /teacher/attendance |
| Student | `cs2401@college.edu` | `student123` | /student/profile |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────┐
│                    CLIENT (Browser)                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐  │
│  │  Login   │  │Dashboard │  │  Forms & Tables  │  │
│  └────┬─────┘  └────┬─────┘  └────────┬─────────┘  │
└───────┼─────────────┼─────────────────┼─────────────┘
        │             │                 │
        ▼             ▼                 ▼
┌─────────────────────────────────────────────────────┐
│              NEXT.JS APP ROUTER                      │
│  ┌──────────────┐  ┌─────────────┐  ┌────────────┐  │
│  │  Middleware   │  │  Server     │  │ API Routes │  │
│  │ (RBAC Guard) │  │  Actions    │  │ (Auth)     │  │
│  └──────┬───────┘  └──────┬──────┘  └─────┬──────┘  │
└─────────┼──────────────────┼───────────────┼─────────┘
          │                  │               │
          ▼                  ▼               ▼
┌─────────────────────────────────────────────────────┐
│                    SERVER LAYER                      │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────┐  │
│  │    Auth      │  │   Server     │  │  Grading   │  │
│  │  (NextAuth)  │  │  Actions     │  │  Engine    │  │
│  └──────┬──────┘  └──────┬───────┘  └─────┬──────┘  │
└─────────┼──────────────────┼───────────────┼─────────┘
          │                  │               │
          ▼                  ▼               ▼
┌─────────────────────────────────────────────────────┐
│                   PRISMA ORM                         │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐  │
│  │Students  │ │Teachers  │ │Attendance│ │Grades  │  │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘  │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│                   POSTGRESQL                          │
└─────────────────────────────────────────────────────┘
```

### Data Flow Example: Marking Attendance
```
Teacher clicks "Save" → Server Action (attendance.ts)
  → Auth check (session & role)
  → Validate input (Zod)
  → Verify teacher is assigned to course
  → DB Transaction:
    ├─ Upsert attendance records
    ├─ Check rolling 30-day attendance rate
    └─ Create notification if < 75%
  → Audit log entry
  → Revalidate UI paths
  → Return success/error response
```

---

## 📊 Database Schema Overview

**21 Models, 100+ fields, Full relational integrity**

```
User ──┬── StudentProfile ── AttendanceRecord
       ├── TeacherProfile  ── TeacherCourse ── Course
       └── AdminProfile
                          ── Grade
                          ── FeeRecord
                          ── StudentDocument

Department ── Batch ── CourseBatch ── Course
                └── TimetableSlot

AuditLog | Notification | Session
```

---

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds = 12
- **JWT Sessions**: 24-hour expiry, HTTP-only secure cookies
- **CSRF Protection**: Built-in via NextAuth
- **Input Validation**: Zod schemas on all server actions
- **Audit Trail**: Every create/update/delete logged with IP + user agent
- **Role Guards**: Middleware blocks unauthorized route access
- **Soft Deletes**: Students marked DROPPED, not permanently deleted

---

## 📝 NPM Scripts

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # ESLint check
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to database
npm run db:migrate   # Run migrations
npm run db:studio    # Open Prisma Studio (visual DB editor)
npm run db:seed      # Populate demo data
```

---

## 🚢 Deployment

### Vercel (Recommended)
```bash
vercel deploy --prod
```
Set environment variables in Vercel dashboard. Vercel will:
1. Run `npm run build`
2. Run `npx prisma generate` (in build step)
3. Deploy serverless functions for Server Actions

### Railway / Render (with PostgreSQL)
1. Create PostgreSQL database
2. Set `DATABASE_URL` in environment
3. Set `NEXTAUTH_SECRET` and `NEXTAUTH_URL`
4. Push code → auto-deploy

---

## 📈 Future Enhancements

- [ ] PDF generation for transcripts and receipts
- [ ] Email notifications (SendGrid / Resend)
- [ ] File uploads (AWS S3 / Cloudinary)
- [ ] Dark mode toggle
- [ ] Export data to CSV/Excel
- [ ] Parent portal access
- [ ] Hostel management module
- [ ] Library management integration
- [ ] Placement/career module
- [ ] Mobile app (React Native)

---

## 📄 License

MIT License — built for educational purposes.
