/**
 * ============================================================
 *  TIMETABLE SERVER ACTIONS
 * ============================================================
 *  Conflict-aware scheduling with constraint validation
 * ============================================================
 */
"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const timetableSlotSchema = z.object({
  batchId: z.string().min(1),
  courseId: z.string().min(1),
  teacherId: z.string().min(1),
  dayOfWeek: z.number().min(0).max(6),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  roomNumber: z.string().min(1),
  semester: z.enum(["SEMESTER_1", "SEMESTER_2", "SEMESTER_3", "SEMESTER_4", "SEMESTER_5", "SEMESTER_6", "SEMESTER_7", "SEMESTER_8"]),
  academicYear: z.string().min(4),
});

type ActionResult =
  | { success: true; message: string; data?: any }
  | { success: false; message: string; conflictType?: string; conflictDetail?: string };

/**
 * Create a timetable slot with conflict detection
 * Checks: teacher availability, room availability, batch availability
 */
export async function createTimetableSlot(formData: FormData): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  const raw: Record<string, any> = Object.fromEntries(formData.entries());
  raw.dayOfWeek = parseInt(raw.dayOfWeek);

  const validation = timetableSlotSchema.safeParse(raw);
  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    validation.error.errors.forEach((err) => {
      if (err.path[0]) fieldErrors[err.path[0]] = err.message;
    });
    return { success: false, message: "Validation failed", conflictType: "VALIDATION", conflictDetail: JSON.stringify(fieldErrors) };
  }

  const data = validation.data;

  try {
    // 1️⃣ Check teacher conflict (same day + time slot)
    const teacherConflict = await prisma.timetableSlot.findFirst({
      where: {
        teacherId: data.teacherId,
        dayOfWeek: data.dayOfWeek,
        isActive: true,
        OR: [
          { startTime: { lte: data.startTime }, endTime: { gt: data.startTime } },
          { startTime: { lt: data.endTime }, endTime: { gte: data.endTime } },
          { startTime: { gte: data.startTime }, endTime: { lte: data.endTime } },
        ],
      },
      include: {
        course: { select: { name: true, code: true } },
        batch: { select: { name: true } },
      },
    });

    if (teacherConflict) {
      return {
        success: false,
        message: `Teacher conflict: ${teacherConflict.course.name} (${teacherConflict.batch.name})`,
        conflictType: "teacher",
        conflictDetail: `Teacher is already teaching "${teacherConflict.course.code}" in ${teacherConflict.batch.name} at ${teacherConflict.startTime}-${teacherConflict.endTime}`,
      };
    }

    // 2️⃣ Check room conflict
    const roomConflict = await prisma.timetableSlot.findFirst({
      where: {
        roomNumber: data.roomNumber,
        dayOfWeek: data.dayOfWeek,
        isActive: true,
        OR: [
          { startTime: { lte: data.startTime }, endTime: { gt: data.startTime } },
          { startTime: { lt: data.endTime }, endTime: { gte: data.endTime } },
          { startTime: { gte: data.startTime }, endTime: { lte: data.endTime } },
        ],
      },
      include: { course: { select: { name: true, code: true } }, batch: { select: { name: true } } },
    });

    if (roomConflict) {
      return {
        success: false,
        message: `Room conflict: ${roomConflict.course.code} in ${roomConflict.roomNumber}`,
        conflictType: "room",
        conflictDetail: `Room ${roomConflict.roomNumber} is already booked for "${roomConflict.course.name}" (${roomConflict.batch.name})`,
      };
    }

    // 3️⃣ Check batch conflict
    const batchConflict = await prisma.timetableSlot.findFirst({
      where: {
        batchId: data.batchId,
        dayOfWeek: data.dayOfWeek,
        isActive: true,
        OR: [
          { startTime: { lte: data.startTime }, endTime: { gt: data.startTime } },
          { startTime: { lt: data.endTime }, endTime: { gte: data.endTime } },
          { startTime: { gte: data.startTime }, endTime: { lte: data.endTime } },
        ],
      },
      include: { course: { select: { name: true, code: true } }, batch: { select: { name: true } }, teacher: { include: { user: { select: { firstName: true, lastName: true } } } } },
    });

    if (batchConflict) {
      return {
        success: false,
        message: `Batch conflict: ${(batchConflict as any).batch?.name || 'Unknown Batch'}`,
        conflictType: "batch",
        conflictDetail: `This batch already has "${batchConflict.course.code}" with ${batchConflict.teacher.user.firstName} ${batchConflict.teacher.user.lastName} at this time`,
      };
    }

    // 4️⃣ All clear — create slot
    const slot = await prisma.timetableSlot.create({
      data,
      include: {
        course: { select: { name: true, code: true } },
        teacher: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
        batch: { select: { name: true, academicYear: true } },
      },
    });

    revalidatePath("/teacher/timetable");
    revalidatePath("/admin/courses");
    return { success: true, message: "Timetable slot created successfully", data: slot };
  } catch (error) {
    console.error("[createTimetableSlot] Error:", error);
    return { success: false, message: "Failed to create timetable slot" };
  }
}

/**
 * Get timetable for a batch
 */
export async function getTimetableByBatch(batchId: string) {
  return prisma.timetableSlot.findMany({
    where: { batchId, isActive: true },
    include: {
      course: { select: { name: true, code: true, credits: true } },
      teacher: { include: { user: { select: { firstName: true, lastName: true, email: true } } } },
      batch: { select: { name: true } },
    },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });
}

/**
 * Get timetable for a teacher
 */
export async function getTimetableByTeacher(teacherId: string, week?: number) {
  return prisma.timetableSlot.findMany({
    where: { teacherId, isActive: true, ...(week !== undefined ? { dayOfWeek: week } : {}) },
    include: {
      course: { select: { name: true, code: true, credits: true } },
      batch: { select: { name: true, department: { select: { name: true, code: true } } } },
    },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });
}

/**
 * Get timetable for a student (via their batch)
 */
export async function getTimetableByStudent(studentId: string) {
  const student = await prisma.studentProfile.findUnique({
    where: { userId: studentId },
    select: { batchId: true },
  });

  if (!student) return [];

  return getTimetableByBatch(student.batchId);
}

/**
 * Delete a timetable slot
 */
export async function deleteTimetableSlot(slotId: string): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    await prisma.timetableSlot.update({
      where: { id: slotId },
      data: { isActive: false },
    });

    revalidatePath("/teacher/timetable");
    return { success: true, message: "Timetable slot removed" };
  } catch (error) {
    console.error("[deleteTimetableSlot] Error:", error);
    return { success: false, message: "Failed to remove slot" };
  }
}

/**
 * Get available rooms for a time slot
 */
export async function getAvailableRooms(
  dayOfWeek: number,
  startTime: string,
  endTime: string
) {
  const allRooms = await prisma.timetableSlot.findMany({
    where: { isActive: true },
    select: { roomNumber: true },
    distinct: ["roomNumber"],
  });

  const bookedSlots = await prisma.timetableSlot.findMany({
    where: {
      dayOfWeek,
      isActive: true,
      OR: [
        { startTime: { lte: startTime }, endTime: { gt: startTime } },
        { startTime: { lt: endTime }, endTime: { gte: endTime } },
      ],
    },
    select: { roomNumber: true },
  });

  const bookedRooms = new Set(bookedSlots.map((s: { roomNumber: string | null }) => s.roomNumber));
  const predefinedRooms = ["CS-101", "CS-102", "CS-103", "ECE-201", "ECE-202", "ME-301", "ME-302", "LAB-1", "LAB-2", "LECTURE-HALL-A", "LECTURE-HALL-B"];

  // Add rooms from existing data
  allRooms.forEach((r: { roomNumber: string | null }) => {
    if (r.roomNumber && !predefinedRooms.includes(r.roomNumber)) {
      predefinedRooms.push(r.roomNumber);
    }
  });

  return {
    available: predefinedRooms.filter((r: string) => !bookedRooms.has(r)),
    booked: bookedRooms,
  };
}
