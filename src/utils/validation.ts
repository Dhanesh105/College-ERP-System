import { z } from "zod";

// --- Student Validation ---
export const studentFormSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  rollNumber: z.string().min(3, "Roll number is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().regex(/^[0-9]{10}$/, "Must be a 10-digit number"),
  dateOfBirth: z.string(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]),
  departmentId: z.string().min(1, "Department is required"),
  batchId: z.string().min(1, "Batch is required"),
  guardianName: z.string().optional(),
  guardianPhone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
});
export type StudentFormInput = z.infer<typeof studentFormSchema>;

// --- Department Validation ---
export const departmentFormSchema = z.object({
  name: z.string().min(3, "Department name must be at least 3 characters"),
  code: z.string().min(2).max(5, "Code must be 2-5 characters"),
  description: z.string().max(500).optional(),
  hodId: z.string().optional().nullable(),
});
export type DepartmentFormInput = z.infer<typeof departmentFormSchema>;

// --- Course Validation ---
export const courseFormSchema = z.object({
  code: z.string().min(4, "Course code must be at least 4 characters").toUpperCase(),
  name: z.string().min(5, "Course name must be at least 5 characters"),
  credits: z.coerce.number().min(1).max(6, "Credits must be between 1 and 6"),
  departmentId: z.string().min(1, "Department is required"),
  semester: z.enum(["SEMESTER_1", "SEMESTER_2", "SEMESTER_3", "SEMESTER_4", "SEMESTER_5", "SEMESTER_6", "SEMESTER_7", "SEMESTER_8"]),
  description: z.string().optional(),
});
export type CourseFormInput = z.infer<typeof courseFormSchema>;

// --- Timetable Slot Validation ---
export const slotFormSchema = z.object({
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Time format: HH:MM").min(1),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Time format: HH:MM").min(1),
  roomNumber: z.string().min(1, "Room is required"),
  teacherId: z.string().min(1, "Teacher is required"),
  dayOfWeek: z.coerce.number().min(0).max(6),
  courseId: z.string().min(1, "Course is required"),
  batchId: z.string().min(1, "Batch is required"),
  semester: z.enum(["SEMESTER_1", "SEMESTER_2", "SEMESTER_3", "SEMESTER_4", "SEMESTER_5", "SEMESTER_6", "SEMESTER_7", "SEMESTER_8"]),
  academicYear: z.string().min(4),
}).refine((data) => data.startTime < data.endTime, {
  message: "Start time must be before end time",
  path: ["endTime"],
});
export type SlotFormInput = z.infer<typeof slotFormSchema>;

// --- Fee Validation ---
export const feeFormSchema = z.object({
  studentId: z.string().min(1, "Student is required"),
  feeStructureId: z.string().min(1, "Fee structure is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  amountPaid: z.coerce.number().min(0).optional(),
  status: z.enum(["PENDING", "PAID", "PARTIAL", "OVERDUE"]).optional(),
});
export type FeeFormInput = z.infer<typeof feeFormSchema>;

// --- Login Validation ---
export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
export type LoginInput = z.infer<typeof loginSchema>;

// --- Registration Validation ---
export const registerSchema = z.object({
  firstName: z.string().min(2, "First name is required"),
  lastName: z.string().min(2, "Last name is required"),
  email: z.string().email("Valid email is required"),
  role: z.enum(["STUDENT", "TEACHER", "ADMIN"]),
  password: z.string().min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must contain an uppercase letter")
    .regex(/[0-9]/, "Must contain a number"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});
export type RegisterInput = z.infer<typeof registerSchema>;

// --- Generic Form Validation Error Extractor ---
export interface ValidationError {
  field?: string;
  message: string;
}

export function extractValidationErrors(error: unknown): ValidationError[] {
  if (error instanceof z.ZodError) {
    return error.errors.map((err) => ({
      field: err.path.join("."),
      message: err.message,
    }));
  }
  return [{ message: "An unknown validation error occurred" }];
}
