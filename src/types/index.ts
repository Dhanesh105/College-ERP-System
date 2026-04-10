/**
 * ============================================================
 *  TYPES & INTERFACES
 * ============================================================
 *  Shared TypeScript types for the entire application
 * ============================================================
 */

import { UserRole, Gender, AttendanceStatus, FeeStatus, ResultStatus } from "@prisma/client";

// ---- Auth & Session Types ----

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  avatar?: string;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

// ---- Student Types ----

export interface StudentProfile {
  id: string;
  userId: string;
  rollNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth: Date;
  gender: Gender;
  department: string;
  batch: string;
  semester: number;
  cgpa?: number;
  status: "ACTIVE" | "GRADUATED" | "DROPPED" | "SUSPENDED";
  admissionDate: Date;
  guardian?: {
    name: string;
    phone: string;
    email?: string;
  };
  address?: string;
}

export interface StudentFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  rollNumber: string;
  departmentId: string;
  batchId: string;
  dateOfBirth: string;
  gender: Gender;
  guardianName?: string;
  guardianPhone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

// ---- Teacher Types ----

export interface TeacherProfile {
  id: string;
  userId: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  designation: string;
  specialization?: string;
  courses: string[];
  joiningDate: Date;
}

// ---- Academic Types ----

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  hodId?: string;
  courseCount: number;
  studentCount: number;
  teacherCount: number;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: number;
  departmentId: string;
  departmentName: string;
  teacherId?: string;
  teacherName?: string;
  maxMarks: number;
  description?: string;
}

export interface Batch {
  id: string;
  name: string;
  academicYear: string;
  departmentId: string;
  departmentName: string;
  capacity: number;
  currentEnrollment: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}

// ---- Attendance Types ----

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  courseId: string;
  courseName: string;
  date: Date;
  status: AttendanceStatus;
  remarks?: string;
  markedBy: string;
}

export interface AttendanceStats {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}

export interface AttendanceMarkInput {
  studentId: string;
  courseId: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
}

// ---- Grading Types ----

export interface GradeRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  credits: number;
  semester: number;
  academicYear: string;
  internalMarks?: number;
  externalMarks?: number;
  totalMarks: number;
  grade: string;
  gradePoint: number;
  status: ResultStatus;
}

export interface GradeInput {
  studentId: string;
  courseId: string;
  semester: number;
  academicYear: string;
  internalMarks?: number;
  externalMarks?: number;
  remarks?: string;
}

export interface TranscriptResult {
  studentName: string;
  rollNumber: string;
  department: string;
  batch: string;
  cgpa: number;
  totalCredits: number;
  passStatus: "PASS" | "FAIL";
  semesters: {
    semester: string;
    gpa: number;
    totalCredits: number;
    courses: {
      courseName: string;
      courseCode: string;
      credits: number;
      marks: number;
      grade: string;
      gradePoint: number;
    }[];
  }[];
}

export interface CourseGrade {
  courseId: string;
  courseName: string;
  credits: number;
  marks: number;
  grade?: string;
  gradePoint?: number;
}

export interface SemesterResult {
  semester: string;
  gpa: number;
  totalCredits: number;
  grades: CourseGrade[];
}

// ---- Timetable Types ----

export interface TimetableSlot {
  id: string;
  courseId: string;
  courseName: string;
  courseCode: string;
  teacherId: string;
  teacherName: string;
  batchId: string;
  batchName: string;
  dayOfWeek: number;
  dayName: string;
  startTime: string;
  endTime: string;
  roomNumber?: string;
  semester: number;
  academicYear: string;
}

export interface TimetableConflict {
  hasConflict: boolean;
  conflictType: "teacher" | "room" | "batch";
  message: string;
}

// ---- Fee Types ----

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  feeType: string;
  amount: number;
  amountPaid: number;
  balance: number;
  status: FeeStatus;
  dueDate: Date;
  paymentDate?: Date;
  paymentMethod?: string;
  receiptNumber?: string;
}

export interface FeeStats {
  totalExpected: number;
  totalCollected: number;
  totalPending: number;
  collectionRate: number;
  byStatus: Record<FeeStatus, { count: number; amount: number }>;
}

// ---- Analytics / Dashboard Types ----

export interface DashboardSummary {
  totalStudents: number;
  activeStudents: number;
  totalTeachers: number;
  totalDepartments: number;
  totalCourses: number;
  recentEnrollments: number;
  averageAttendanceRate: string;
}

export interface ChartData {
  label: string;
  value: number;
  color?: string;
}

export interface DepartmentData {
  name: string;
  code: string;
  studentCount: number;
}

// ---- Notification Types ----

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "ALERT" | "INFO" | "WARNING" | "ERROR";
  isRead: boolean;
  createdAt: Date;
  data?: Record<string, unknown>;
}

// ---- Document Types ----

export interface StudentDocument {
  id: string;
  studentId: string;
  documentType: string;
  fileName: string;
  fileUrl: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: Date;
}

// ---- Audit Log Types ----

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entity: string;
  entityId?: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  ipAddress?: string;
  createdAt: Date;
}

// ---- Pagination ----

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
  limit: number;
}

// ---- Form Response ----

export interface FormResponse {
  success: boolean;
  message: string;
  data?: any;
  errors?: Record<string, string>;
}
