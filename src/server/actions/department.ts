/**
 * ============================================================
 *  DEPARTMENT & COURSE SERVER ACTIONS
 * ============================================================
 */
"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// ---- Schemas ----

const departmentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters").toUpperCase(),
  description: z.string().optional(),
  hodId: z.string().optional().nullable(),
});

const courseSchema = z.object({
  name: z.string().min(2),
  code: z.string().min(2).toUpperCase(),
  credits: z.coerce.number().min(1).max(6),
  description: z.string().optional(),
  departmentId: z.string().min(1),
  semester: z.enum(["SEMESTER_1", "SEMESTER_2", "SEMESTER_3", "SEMESTER_4", "SEMESTER_5", "SEMESTER_6", "SEMESTER_7", "SEMESTER_8"]),
});

const batchSchema = z.object({
  name: z.string().min(2),
  academicYear: z.string().min(4),
  departmentId: z.string().min(1),
  capacity: z.coerce.number().min(10).max(200),
  startDate: z.string(),
  endDate: z.string(),
});

// ---- Types ----

type ActionResult =
  | { success: true; message: string; data?: any }
  | { success: false; message: string; fieldErrors?: Record<string, string> };

// ---- Department Actions ----

export async function createDepartment(formData: FormData): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  const raw: Record<string, any> = Object.fromEntries(formData.entries());
  const validation = departmentSchema.safeParse(raw);

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    validation.error.errors.forEach((err) => {
      if (err.path[0]) fieldErrors[err.path[0]] = err.message;
    });
    return { success: false, message: "Validation failed", fieldErrors };
  }

  try {
    const dept = await prisma.department.create({
      data: {
        name: validation.data.name,
        code: validation.data.code,
        description: validation.data.description || null,
        hodId: validation.data.hodId || null,
      },
    });

    revalidatePath("/admin/departments");
    return { success: true, message: "Department created successfully", data: dept };
  } catch (error) {
    console.error("[createDepartment] Error:", error);
    return { success: false, message: "Failed to create department" };
  }
}

export async function getDepartments() {
  const session = await getServerSession(authOptions);
  if (!session) return [];

  return prisma.department.findMany({
    include: {
      _count: {
        select: {
          courses: true,
          batches: { where: { isActive: true } },
          teachers: true,
        },
      },
      hod: {
        select: {
          id: true,
          user: { select: { firstName: true, lastName: true } },
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

export async function deleteDepartment(id: string): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "SUPER_ADMIN") {
    return { success: false, message: "Only Super Admin can delete departments" };
  }

  try {
    await prisma.department.delete({ where: { id } });
    revalidatePath("/admin/departments");
    return { success: true, message: "Department deleted successfully" };
  } catch (error) {
    console.error("[deleteDepartment] Error:", error);
    return { success: false, message: "Failed to delete department. Ensure it has no courses or batches." };
  }
}

// ---- Course Actions ----

export async function createCourse(formData: FormData): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  const raw: Record<string, any> = Object.fromEntries(formData.entries());
  const validation = courseSchema.safeParse(raw);

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    validation.error.errors.forEach((err) => {
      if (err.path[0]) fieldErrors[err.path[0]] = err.message;
    });
    return { success: false, message: "Validation failed", fieldErrors };
  }

  try {
    const course = await prisma.course.create({
      data: validation.data,
    });

    revalidatePath("/admin/courses");
    return { success: true, message: "Course created successfully", data: course };
  } catch (error) {
    console.error("[createCourse] Error:", error);
    return { success: false, message: "Failed to create course. Code may already exist." };
  }
}

export async function getCourses(departmentId?: string) {
  const session = await getServerSession(authOptions);
  if (!session) return [];

  return prisma.course.findMany({
    where: departmentId ? { departmentId } : undefined,
    include: {
      department: { select: { name: true, code: true } },
      teacherCourses: {
        include: {
          teacher: {
            include: {
              user: { select: { firstName: true, lastName: true } },
            },
          },
        },
      },
      _count: { select: { grades: true } },
    },
    orderBy: { code: "asc" },
  });
}

export async function assignTeacherToCourse(
  courseId: string,
  teacherId: string,
  academicYear: string,
  isPrimary = false
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    await prisma.teacherCourse.create({
      data: { courseId, teacherId, academicYear, isPrimary },
    });

    revalidatePath("/admin/courses");
    return { success: true, message: "Teacher assigned to course" };
  } catch (error) {
    console.error("[assignTeacherToCourse] Error:", error);
    return { success: false, message: "Failed to assign teacher. May already be assigned." };
  }
}

// ---- Batch Actions ----

export async function createBatch(formData: FormData): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  const raw: Record<string, any> = Object.fromEntries(formData.entries());
  const validation = batchSchema.safeParse(raw);

  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    validation.error.errors.forEach((err) => {
      if (err.path[0]) fieldErrors[err.path[0]] = err.message;
    });
    return { success: false, message: "Validation failed", fieldErrors };
  }

  try {
    const batch = await prisma.batch.create({
      data: {
        name: validation.data.name,
        academicYear: validation.data.academicYear,
        departmentId: validation.data.departmentId,
        capacity: validation.data.capacity,
        startDate: new Date(validation.data.startDate),
        endDate: new Date(validation.data.endDate),
      },
    });

    revalidatePath("/admin/departments");
    return { success: true, message: "Batch created successfully" };
  } catch (error) {
    console.error("[createBatch] Error:", error);
    return { success: false, message: "Failed to create batch" };
  }
}

export async function getBatches(departmentId?: string) {
  return prisma.batch.findMany({
    where: departmentId ? { departmentId } : undefined,
    include: {
      department: { select: { name: true, code: true } },
      _count: { select: { students: { where: { status: "ACTIVE" } } } },
    },
    orderBy: { name: "asc" },
  });
}
