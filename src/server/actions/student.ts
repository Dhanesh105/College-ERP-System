/**
 * ============================================================
 *  STUDENT MANAGEMENT SERVER ACTIONS
 * ============================================================
 *  - CRUD for student profiles
 *  - Upload support stub (integrate with AWS S3 / Cloudinary)
 * ============================================================
 */

"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// ---- Validation ----

const studentSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  rollNumber: z.string().min(1, "Roll number is required"),
  departmentId: z.string().min(1, "Department is required"),
  batchId: z.string().min(1, "Batch is required"),
  dateOfBirth: z.string(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
});

type StudentInput = z.infer<typeof studentSchema>;

// ---- Types ----

export type ActionResult =
  | { success: true; message: string; data?: any }
  | { success: false; message: string; fieldErrors?: Record<string, string> };

// ---- Actions ----

/**
 * Create a new student (Admin only)
 */
export async function createStudent(
  formData: FormData
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  const raw: Record<string, any> = {};
  formData.forEach((value, key) => {
    raw[key] = value;
  });

  const validation = studentSchema.safeParse(raw);
  if (!validation.success) {
    const fieldErrors: Record<string, string> = {};
    validation.error.errors.forEach((err) => {
      if (err.path[0]) fieldErrors[err.path[0]] = err.message;
    });
    return { success: false, message: "Validation failed", fieldErrors };
  }

  const data = validation.data;

  try {
    // Create user account for the student
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash: "", // Password set separately or via email invite
        firstName: data.firstName,
        lastName: data.lastName,
        phone: data.phone || null,
        role: "STUDENT",
        isActive: true,
      },
    });

    // Create student profile
    await prisma.studentProfile.create({
      data: {
        userId: user.id,
        rollNumber: data.rollNumber,
        dateOfBirth: new Date(data.dateOfBirth),
        gender: data.gender,
        guardianName: data.guardianName || null,
        guardianPhone: data.guardianPhone || null,
        address: data.address || null,
        city: data.city || null,
        state: data.state || null,
        pincode: data.pincode || null,
        batchId: data.batchId,
        admissionDate: new Date(),
        status: "ACTIVE",
      },
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE_STUDENT",
        entity: "Student",
        entityId: user.id,
        newValue: { ...data },
      },
    });

    revalidatePath("/admin/students");
    return { success: true, message: "Student created successfully" };
  } catch (error) {
    console.error("[createStudent] Error:", error);
    return { success: false, message: "Failed to create student" };
  }
}

/**
 * Get all students with filtering
 */
export async function getStudents(filters?: {
  departmentId?: string;
  batchId?: string;
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const session = await getServerSession(authOptions);
  if (!session) return { students: [], total: 0 };

  const page = filters?.page ?? 1;
  const limit = filters?.limit ?? 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (filters?.departmentId) where.batch = { departmentId: filters.departmentId };
  if (filters?.batchId) where.batchId = filters.batchId;
  if (filters?.status) where.status = filters.status;
  if (filters?.search) {
    where.OR = [
      { rollNumber: { contains: filters.search, mode: "insensitive" } },
      { user: { firstName: { contains: filters.search, mode: "insensitive" } } },
      { user: { lastName: { contains: filters.search, mode: "insensitive" } } },
      { user: { email: { contains: filters.search, mode: "insensitive" } } },
    ];
  }

  const [students, total] = await Promise.all([
    prisma.studentProfile.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: { select: { firstName: true, lastName: true, email: true, phone: true } },
        batch: { select: { name: true, academicYear: true, department: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.studentProfile.count({ where }),
  ]);

  return {
    students,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

/**
 * Update student profile
 */
export async function updateStudent(
  studentId: string,
  formData: FormData
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  const raw: Record<string, any> = {};
  formData.forEach((value, key) => {
    raw[key] = value;
  });

  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      departmentId,
      batchId,
      dateOfBirth,
      gender,
      guardianName,
      guardianPhone,
      address,
      city,
      state,
      pincode,
      status,
    } = raw;

    // Update user
    await prisma.user.update({
      where: { id: studentId },
      data: { firstName, lastName, email, phone: phone || null },
    });

    // Update student profile
    await prisma.studentProfile.update({
      where: { userId: studentId },
      data: {
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        gender: gender || undefined,
        guardianName: guardianName || null,
        guardianPhone: guardianPhone || null,
        address: address || null,
        city: city || null,
        state: state || null,
        pincode: pincode || null,
        batchId: batchId || undefined,
        status: status || undefined,
      },
    });

    revalidatePath("/admin/students");
    return { success: true, message: "Student updated successfully" };
  } catch (error) {
    console.error("[updateStudent] Error:", error);
    return { success: false, message: "Failed to update student" };
  }
}

/**
 * Delete student (soft delete - sets status to DROPPED)
 */
export async function deleteStudent(
  studentId: string
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    await prisma.studentProfile.update({
      where: { userId: studentId },
      data: { status: "DROPPED" },
    });

    await prisma.user.update({
      where: { id: studentId },
      data: { isActive: false },
    });

    revalidatePath("/admin/students");
    return { success: true, message: "Student deactivated successfully" };
  } catch (error) {
    console.error("[deleteStudent] Error:", error);
    return { success: false, message: "Failed to deactivate student" };
  }
}
