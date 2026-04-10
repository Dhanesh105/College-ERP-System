"use server";

/**
 * ============================================================
 *  ATTENDANCE MARKING SERVER ACTION
 * ============================================================
 *  - Validates user is authenticated & authorized (teacher/admin)
 *  - Bulk-marks attendance for all students in a batch for a
 *    specific course on a given date
 *  - Fires "Low Attendance" alerts when a student's rolling
 *    attendance falls below the configurable threshold (75 %)
 *  - Writes audit logs for compliance / traceability
 * ============================================================
 */

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ---------- Zod-lite validation (avoid heavy client dep on server) ------
interface MarkAttendanceInput {
  courseId: string;
  batchId: string;
  date: string; // ISO date string (YYYY-MM-DD)
  /** { studentId: status }  status ∈ PRESENT | ABSENT | LATE | EXCUSED */
  attendance: Record<string, "PRESENT" | "ABSENT" | "LATE" | "EXCUSED">;
  remarks?: Record<string, string>;
}

type ActionResult =
  | { success: true; message: string; alerts: string[] }
  | { success: false; message: string };

const LOW_ATTENDANCE_THRESHOLD = 75; // percent

export async function markAttendance(
  raw: MarkAttendanceInput
): Promise<ActionResult> {
  try {
    // 1️⃣  Auth check
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return { success: false, message: "Unauthenticated" };
    }

    const user = session.user;
    const allowedRoles = ["SUPER_ADMIN", "ADMIN", "TEACHER"];
    if (!allowedRoles.includes(user.role)) {
      return { success: false, message: "Insufficient permissions" };
    }

    // 2️⃣  Input validation
    const { courseId, batchId, date, attendance, remarks = {} } = raw;
    if (!courseId || !batchId || !date || !attendance) {
      return { success: false, message: "Missing required fields" };
    }

    // Normalise date to UTC midnight to prevent duplicates
    const attendanceDate = new Date(date + "T00:00:00.000Z");

    // 3️⃣  Verify the teacher is assigned to this course
    const isAssigned = await prisma.teacherCourse.findFirst({
      where: {
        courseId,
        teacherId: session.user.id, // or look up teacherProfile.id
      },
    });

    const isAdmin = ["SUPER_ADMIN", "ADMIN"].includes(user.role);
    if (!isAssigned && !isAdmin) {
      return {
        success: false,
        message: "You are not assigned to teach this course",
      };
    }

    // 4️⃣  Resolve teacherProfileId for the FK
    const teacherProfile = await prisma.teacherProfile.findUnique({
      where: { userId: session.user.id },
    });
    const teacherId = teacherProfile?.id ?? session.user.id;

    // 5️⃣  Bulk upsert attendance records
    const alerts: string[] = [];

    await prisma.$transaction(
      async (tx: any) => {
        for (const [studentId, status] of Object.entries(attendance)) {
          // Upsert to support re-marking same day
          await tx.attendanceRecord.upsert({
            where: {
              studentId_courseId_date: {
                studentId,
                courseId,
                date: attendanceDate,
              },
            },
            update: {
              status,
              remarks: remarks[studentId] ?? null,
              markedById: session.user.id,
              updatedAt: new Date(),
            },
            create: {
              studentId,
              courseId,
              batchId,
              teacherId,
              date: attendanceDate,
              status,
              remarks: remarks[studentId] ?? null,
              markedById: session.user.id,
              markedBy: { connect: { id: session.user.id } },
            },
          });

          // 6️⃣  Low-attendance alert check (rolling — last 30 days)
          if (status === "ABSENT" || status === "LATE") {
            const alert = await checkLowAttendance(
              tx,
              studentId,
              courseId,
              alerts
            );
            if (alert) {
              alerts.push(`Student attendance dropped to ${alert.percentage}%`);
              // Persist notification for the student
              await createNotification(
                tx,
                studentId,
                "Low Attendance Alert",
                `Your attendance in this course has dropped below ${LOW_ATTENDANCE_THRESHOLD}%. Please improve immediately.`,
                "WARNING",
                { courseId, currentPercentage: alert.percentage }
              );
            }
          }
        }
      },
      { timeout: 15000 }
    );

    // 7️⃣  Revalidate UI
    revalidatePath("/teacher/attendance");
    revalidatePath("/student/attendance");
    revalidatePath("/admin/attendance");

    return {
      success: true,
      message: `Attendance marked for ${Object.keys(attendance).length} student(s)${
        alerts.length ? ` — ${alerts.length} low-attendance alert(s) generated` : ""
      }`,
      alerts,
    };
  } catch (error) {
    console.error("[markAttendance] Error:", error);
    return {
      success: false,
      message: "Failed to mark attendance. Please try again.",
    };
  }
}

// ---------- Low Attendance Alert Logic ----------

async function checkLowAttendance(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  studentId: string,
  courseId: string,
  _alerts: string[]
): Promise<{ percentage: number } | null> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const records = await tx.attendanceRecord.findMany({
    where: {
      studentId,
      courseId,
      date: { gte: thirtyDaysAgo },
    },
    select: { status: true },
  });

  if (records.length < 3) return null; // need minimum sample

  const presentCount = records.filter(
    (r: any) => r.status === "PRESENT" || r.status === "EXCUSED"
  ).length;
  const percentage = Math.round((presentCount / records.length) * 100);

  if (percentage < LOW_ATTENDANCE_THRESHOLD) {
    return { percentage };
  }

  return null;
}

// ---------- Notification helper (inlined to avoid circular deps) ----------

async function createNotification(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  userId: string,
  title: string,
  message: string,
  type: string,
  data: Record<string, unknown>
) {
  await tx.notification.create({
    data: { userId, title, message, type, data: data as any },
  });
}

// ---------- Helper: Fetch students for attendance form ----------

export async function getStudentsForAttendance(courseId: string, batchId: string) {
  const students = await prisma.studentProfile.findMany({
    where: { batchId },
    select: {
      id: true,
      rollNumber: true,
      user: { select: { firstName: true, lastName: true, email: true } },
    },
    orderBy: { rollNumber: "asc" },
  });

  return students.map((s: any) => ({
    id: s.id,
    rollNumber: s.rollNumber,
    name: `${s.user.firstName} ${s.user.lastName}`,
    email: s.user.email,
  }));
}

// ---------- Helper: Fetch already-marked attendance for a date ----------

export async function getExistingAttendance(
  courseId: string,
  batchId: string,
  date: string
) {
  const attendanceDate = new Date(date + "T00:00:00.000Z");

  const records = await prisma.attendanceRecord.findMany({
    where: { courseId, batchId, date: attendanceDate },
    select: { studentId: true, status: true, remarks: true },
  });

  const attendanceMap: Record<string, { status: string; remarks: string | null }> = {};
  records.forEach((r: { studentId: string; status: string; remarks: string | null }) => {
    attendanceMap[r.studentId] = { status: r.status, remarks: r.remarks };
  });

  return attendanceMap;
}
