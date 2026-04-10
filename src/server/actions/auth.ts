/**
 * ============================================================
 *  AUTH SERVER ACTIONS
 * ============================================================
 *  - Login
 *  - Logout
 *  - Password management
 * ============================================================
 */

"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
// Local type to avoid Prisma Client import issues
type UserRole = "SUPER_ADMIN" | "ADMIN" | "TEACHER" | "STUDENT";
import { z } from "zod";

// ---- Validation schemas ----

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const registerSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  // Role is intentionally excluded to prevent client-side privilege escalation
});

// ---- Types ----

export type LoginResult =
  | { success: true; redirectUrl: string }
  | { success: false; error: string };

export type RegisterResult =
  | { success: true; message: string }
  | { success: false; error: string; fieldErrors?: Record<string, string> };

// ---- Server Actions ----

/**
 * Login action (used for credentials-based auth)
 */
export async function loginUser(
  rawInput: FormData
): Promise<LoginResult> {
  try {
    const result = loginSchema.safeParse({
      email: rawInput.get("email"),
      password: rawInput.get("password"),
    });

    if (!result.success) {
      return { success: false, error: "Please enter a valid email and password" };
    }

    const { email, password } = result.data;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash) {
      return { success: false, error: "Invalid email or password" };
    }

    // Check account status
    if (!user.isActive) {
      return { success: false, error: "Account is deactivated. Contact an administrator." };
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return { success: false, error: "Invalid email or password" };
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Determine redirect based on role
    const redirectUrl = getDashboardUrl(user.role);

    return { success: true, redirectUrl };
  } catch (error) {
    console.error("[loginUser] Error:", error);
    return { success: false, error: "An unexpected error occurred. Please try again." };
  }
}

/**
 * Register a new user
 */
export async function registerUser(
  rawInput: FormData
): Promise<RegisterResult> {
  try {
    const result = registerSchema.safeParse({
      firstName: rawInput.get("firstName"),
      lastName: rawInput.get("lastName"),
      email: rawInput.get("email"),
      password: rawInput.get("password"),
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0]] = err.message;
        }
      });
      return { success: false, error: "Validation failed", fieldErrors };
    }

    const { firstName, lastName, email, password } = result.data;
    const role: UserRole = "STUDENT";

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName,
        lastName,


        role: role,
        isActive: false, // All public registrations require administrator activation
      },
    });

    // Create role-specific profile
    await createProfileForUser(user.id, role as UserRole);

    // Log audit
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "REGISTER_USER",
        entity: "User",
        entityId: user.id,
        newValue: { firstName, lastName, email, role },
      },
    });

    return { success: true, message: "Registration successful! Your account is pending administrator activation." };
  } catch (error) {
    console.error("[registerUser] Error:", error);
    return { success: false, error: "Registration failed. Please try again." };
  }
}

/**
 * Update password
 */
export async function updatePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) {
      return { success: false, error: "User not found" };
    }

    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return { success: false, error: "Current password is incorrect" };
    }

    if (newPassword.length < 8) {
      return { success: false, error: "Password must be at least 8 characters" };
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    return { success: true };
  } catch (error) {
    console.error("[updatePassword] Error:", error);
    return { success: false, error: "Failed to update password" };
  }
}

// ---- Helpers ----

function getDashboardUrl(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
    case "ADMIN":
      return "/admin/analytics";
    case "TEACHER":
      return "/teacher/attendance";
    case "STUDENT":
      return "/student/profile";
    default:
      return "/";
  }
}

async function createProfileForUser(userId: string, role: UserRole) {
  switch (role) {
    case "STUDENT":
      return prisma.studentProfile.create({
        data: {
          userId,
          rollNumber: `STU${Date.now()}`,
          dateOfBirth: new Date(),
          gender: "OTHER",
          status: "ACTIVE",
          // Default batch - should be assigned by admin
          batchId: "", // Will be updated by admin
        },
      });
    case "TEACHER":
      return prisma.teacherProfile.create({
        data: {
          userId,
          employeeId: `EMP${Date.now()}`,
          designation: "Assistant Professor",
        },
      });
    case "ADMIN":
      return prisma.adminProfile.create({
        data: {
          userId,
          staffId: `ADM${Date.now()}`,
          designation: "Staff",
        },
      });
    default:
      return null;
  }
}
