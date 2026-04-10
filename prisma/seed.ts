/**
 * ============================================================
 *  PRISMA SEED SCRIPT
 * ============================================================
 *  Populates database with realistic demo data for testing
 * ============================================================
 */

import { PrismaClient, UserRole, Gender, Semester, AttendanceStatus, ResultStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.attendanceRecord.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.timetableSlot.deleteMany();
  await prisma.studentDocument.deleteMany();
  await prisma.feeRecord.deleteMany();
  await prisma.feeStructure.deleteMany();
  await prisma.teacherCourse.deleteMany();
  await prisma.studentProfile.deleteMany();
  await prisma.teacherProfile.deleteMany();
  await prisma.adminProfile.deleteMany();
  await prisma.courseBatch.deleteMany();
  await prisma.timetableSlot.deleteMany();
  await prisma.batch.deleteMany();
  await prisma.course.deleteMany();
  await prisma.department.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  // ---- Hash passwords ----
  const adminPassword = await bcrypt.hash("admin123", 12);
  const teacherPassword = await bcrypt.hash("teacher123", 12);
  const studentPassword = await bcrypt.hash("student123", 12);

  // ---- Departments ----
  console.log("  📁 Departments");
  const cs = await prisma.department.create({
    data: { name: "Computer Science", code: "CS", description: "Department of Computer Science and Engineering" },
  });
  const ece = await prisma.department.create({
    data: { name: "Electronics & Communication", code: "ECE", description: "Department of Electronics and Communication Engineering" },
  });
  const mech = await prisma.department.create({
    data: { name: "Mechanical Engineering", code: "ME", description: "Department of Mechanical Engineering" },
  });

  // ---- Admin Users ----
  console.log("  👤 Admin Users");
  const superAdmin = await prisma.user.create({
    data: {
      email: "superadmin@college.edu",
      passwordHash: adminPassword,
      firstName: "Super",
      lastName: "Admin",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
    },
  });
  await prisma.adminProfile.create({
    data: { userId: superAdmin.id, staffId: "SA001", designation: "Super Administrator" },
  });

  const admin = await prisma.user.create({
    data: {
      email: "admin@college.edu",
      passwordHash: adminPassword,
      firstName: "John",
      lastName: "Administrator",
      role: UserRole.ADMIN,
      isActive: true,
    },
  });
  await prisma.adminProfile.create({
    data: { userId: admin.id, staffId: "ADM001", designation: "College Administrator" },
  });

  // ---- Teachers ----
  console.log("  👨‍🏫 Teachers");
  const teachers: any[] = [];
  const teacherData = [
    { first: "Alice", last: "Smith", dept: cs.id, desig: "Professor" },
    { first: "Bob", last: "Johnson", dept: cs.id, desig: "Associate Professor" },
    { first: "Catherine", last: "Williams", dept: ece.id, desig: "Professor" },
    { first: "David", last: "Brown", dept: mech.id, desig: "Assistant Professor" },
  ];

  for (const t of teacherData) {
    const teacherUser = await prisma.user.create({
      data: {
        email: `${t.first.toLowerCase()}@college.edu`,
        passwordHash: teacherPassword,
        firstName: t.first,
        lastName: t.last,
        role: UserRole.TEACHER,
        isActive: true,
      },
    });
    const prof = await prisma.teacherProfile.create({
      data: {
        userId: teacherUser.id,
        employeeId: `EMP${teachers.length + 1}`,
        departmentId: t.dept,
        designation: t.desig,
        qualification: "Ph.D.",
        experience: 5 + teachers.length,
      },
    });
    teachers.push({ user: teacherUser, profile: prof });
  }

  // Make Alice Smith HOD of CS
  await prisma.department.update({
    where: { id: cs.id },
    data: { hodId: teachers[0].profile.id },
  });

  // ---- Batches ----
  console.log("  📦 Batches");
  const csBatch = await prisma.batch.create({
    data: {
      name: "CS-A-2024",
      academicYear: "2024-2025",
      departmentId: cs.id,
      capacity: 60,
      startDate: new Date("2024-08-01"),
      endDate: new Date("2028-05-31"),
      isActive: true,
    },
  });

  // ---- Courses ----
  console.log("  📚 Courses");
  const courses: any[] = [];
  const courseData = [
    { code: "CS101", name: "Data Structures & Algorithms", credits: 4, dept: cs.id, sem: Semester.SEMESTER_1 },
    { code: "CS201", name: "Database Management Systems", credits: 4, dept: cs.id, sem: Semester.SEMESTER_3 },
    { code: "CS301", name: "Operating Systems", credits: 3, dept: cs.id, sem: Semester.SEMESTER_4 },
    { code: "CS401", name: "Machine Learning", credits: 4, dept: cs.id, sem: Semester.SEMESTER_6 },
    { code: "ECE101", name: "Digital Electronics", credits: 3, dept: ece.id, sem: Semester.SEMESTER_2 },
    { code: "ME301", name: "Thermodynamics", credits: 4, dept: mech.id, sem: Semester.SEMESTER_5 },
  ];

  for (const c of courseData) {
    const course = await prisma.course.create({
      data: {
        code: c.code,
        name: c.name,
        credits: c.credits,
        semester: c.sem,
        departmentId: c.dept,
      }
    });
    courses.push(course);
  }

  // Link courses to batches
  await prisma.courseBatch.create({
    data: { courseId: courses[0].id, batchId: csBatch.id },
  });
  await prisma.courseBatch.create({
    data: { courseId: courses[1].id, batchId: csBatch.id },
  });

  // Assign teachers to courses
  await prisma.teacherCourse.create({
    data: { teacherId: teachers[0].profile.id, courseId: courses[0].id, academicYear: "2024-2025", isPrimary: true },
  });
  await prisma.teacherCourse.create({
    data: { teacherId: teachers[1].profile.id, courseId: courses[1].id, academicYear: "2024-2025", isPrimary: true },
  });

  // ---- Students ----
  console.log("  🎓 Students");
  const students = [];
  const studentData = [
    { first: "Alice", last: "Williams", roll: "CS2401" },
    { first: "Bob", last: "Jones", roll: "CS2402" },
    { first: "Charlie", last: "Brown", roll: "CS2403" },
    { first: "Diana", last: "Ross", roll: "CS2404" },
    { first: "Ethan", last: "Hunt", roll: "CS2405" },
    { first: "Fiona", last: "Apple", roll: "CS2406" },
    { first: "George", last: "Lucas", roll: "CS2407" },
    { first: "Hannah", last: "Montana", roll: "CS2408" },
  ];

  for (const s of studentData) {
    const user = await prisma.user.create({
      data: {
        email: `${s.roll.toLowerCase()}@college.edu`,
        passwordHash: studentPassword,
        firstName: s.first,
        lastName: s.last,
        phone: `+1 555-01${Math.floor(Math.random() * 90 + 10)}`,
        role: UserRole.STUDENT,
        isActive: true,
      },
    });

    const profile = await prisma.studentProfile.create({
      data: {
        userId: user.id,
        rollNumber: s.roll,
        dateOfBirth: new Date(`2005-${Math.floor(Math.random() * 12 + 1)}-${Math.floor(Math.random() * 28 + 1)}`),
        gender: Math.random() > 0.5 ? Gender.MALE : Gender.FEMALE,
        batchId: csBatch.id,
        admissionDate: new Date("2024-08-01"),
        status: "ACTIVE",
        guardianName: `Guardian of ${s.first}`,
        guardianPhone: `+1 555-20${Math.floor(Math.random() * 90 + 10)}`,
        city: "New York",
        state: "NY",
      },
    });

    // Assign some grades
    await prisma.grade.create({
      data: {
        studentId: profile.id,
        courseId: courses[0].id,
        semester: Semester.SEMESTER_1,
        academicYear: "2024-2025",
        credits: 4, // Match CS101 credits
        internalMarks: Math.floor(Math.random() * 15 + 30),
        externalMarks: Math.floor(Math.random() * 20 + 45),
        totalMarks: Math.floor(Math.random() * 30 + 70),
        grade: "A",
        gradePoint: 8,
        gpa: 8,
        status: ResultStatus.PUBLISHED,
        publishedAt: new Date(),
      },
    });

    students.push({ user, profile });
  }

  // ---- Attendance Records ----
  console.log("  📅 Attendance");
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    for (const student of students) {
      const random = Math.random();
      let status: AttendanceStatus = AttendanceStatus.PRESENT;
      if (random < 0.08) status = AttendanceStatus.ABSENT;
      else if (random < 0.12) status = AttendanceStatus.LATE;
      else if (random < 0.14) status = AttendanceStatus.EXCUSED;

      await prisma.attendanceRecord.create({
        data: {
          studentId: student.profile.id,
          courseId: courses[0].id,
          batchId: csBatch.id,
          teacherId: teachers[0].profile.id,
          date,
          status,
          markedById: teachers[0].user.id,
        },
      });
    }
  }

  // ---- Timetable Slots ----
  console.log("  📆 Timetable");
  const timetableData = [
    { day: 0, start: "09:00", end: "10:00", course: courses[0], teacher: teachers[0], room: "CS-101" },
    { day: 1, start: "10:00", end: "11:00", course: courses[1], teacher: teachers[1], room: "CS-102" },
    { day: 2, start: "11:00", end: "12:00", course: courses[0], teacher: teachers[0], room: "CS-101" },
    { day: 3, start: "14:00", end: "15:00", course: courses[1], teacher: teachers[1], room: "CS-102" },
    { day: 4, start: "09:00", end: "10:00", course: courses[0], teacher: teachers[0], room: "CS-101" },
  ];

  for (const t of timetableData) {
    await prisma.timetableSlot.create({
      data: {
        batchId: csBatch.id,
        teacherId: t.teacher.profile.id,
        courseId: t.course.id,
        dayOfWeek: t.day,
        startTime: t.start,
        endTime: t.end,
        roomNumber: t.room,
        semester: Semester.SEMESTER_1,
        academicYear: "2024-2025",
        isActive: true,
      },
    });
  }

  // ---- Fee Records ----
  console.log("  💰 Fees");
  const feeStructure = await prisma.feeStructure.create({
    data: {
      name: "Tuition Fee 2024-25",
      amount: 50000,
      frequency: "ANNUAL",
      dueDate: new Date("2024-09-30"),
      academicYear: "2024-2025",
    },
  });

  for (const student of students) {
    const random = Math.random();
    const status = random < 0.6 ? "PAID" : random < 0.85 ? "PENDING" : "OVERDUE";
    await prisma.feeRecord.create({
      data: {
        studentId: student.profile.id,
        feeStructureId: feeStructure.id,
        amount: 50000,
        amountPaid: status === "PAID" ? 50000 : 0,
        status: status as any,
        paymentDate: status === "PAID" ? new Date("2024-08-15") : undefined,
        paymentMethod: status === "PAID" ? "ONLINE" : undefined,
        receiptNumber: status === "PAID" ? `REC${Math.floor(Math.random() * 9000 + 1000)}` : undefined,
      },
    });
  }

  console.log("✅ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
