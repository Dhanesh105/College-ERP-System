/**
 * ============================================================
 *  GRADING UTILITY LIBRARY
 * ============================================================
 *  Converts raw exam marks → grade letter → grade point → GPA.
 *  Supports multiple grading scales (10-point, 4-point, custom).
 *  Calculates semester GPA and cumulative CGPA.
 * ============================================================
 */

// ─────────────────────────────────────────────
//  GRADING SCALES
// ─────────────────────────────────────────────

export interface GradingScaleEntry {
  min: number; // inclusive lower bound
  max?: number; // exclusive upper bound (omit for "≥ min")
  grade: string; // letter grade
  point: number; // quality points (for GPA)
}

/** Default 10-point grading scale (common in Indian universities) */
export const DEFAULT_GRADING_SCALE: GradingScaleEntry[] = [
  { min: 90, grade: "O", point: 10 },
  { min: 80, max: 90, grade: "A+", point: 9 },
  { min: 70, max: 80, grade: "A", point: 8 },
  { min: 60, max: 70, grade: "B+", point: 7 },
  { min: 55, max: 60, grade: "B", point: 6 },
  { min: 50, max: 55, grade: "C", point: 5 },
  { min: 40, max: 50, grade: "P", point: 4 },
  { min: 0, max: 40, grade: "F", point: 0 },
];

/** US-style 4-point grading scale */
export const FOUR_POINT_SCALE: GradingScaleEntry[] = [
  { min: 93, grade: "A", point: 4.0 },
  { min: 90, max: 93, grade: "A-", point: 3.7 },
  { min: 87, max: 90, grade: "B+", point: 3.3 },
  { min: 83, max: 87, grade: "B", point: 3.0 },
  { min: 80, max: 83, grade: "B-", point: 2.7 },
  { min: 77, max: 80, grade: "C+", point: 2.3 },
  { min: 73, max: 77, grade: "C", point: 2.0 },
  { min: 70, max: 73, grade: "C-", point: 1.7 },
  { min: 60, max: 70, grade: "D", point: 1.0 },
  { min: 0, max: 60, grade: "F", point: 0.0 },
];

// ─────────────────────────────────────────────
//  CORE CONVERSION FUNCTIONS
// ─────────────────────────────────────────────

/**
 * Resolve a grade entry from a numeric mark.
 */
export function convertMarksToGrade(
  marks: number,
  scale: GradingScaleEntry[] = DEFAULT_GRADING_SCALE
): { grade: string; point: number } {
  const clamped = Math.max(0, Math.min(100, marks));

  for (const entry of scale) {
    const max = entry.max ?? Infinity;
    if (clamped >= entry.min && clamped < max) {
      return { grade: entry.grade, point: entry.point };
    }
  }

  // Should never reach here if 0 is the lowest min
  return { grade: "F", point: 0 };
}

/**
 * Compute per-course GPA (grade × credits).
 */
export function calculateCourseGPA(
  gradePoint: number,
  credits: number
): number {
  return gradePoint * credits;
}

// ─────────────────────────────────────────────
//  SEMESTER GPA
// ─────────────────────────────────────────────

export interface CourseGrade {
  courseId: string;
  courseName: string;
  credits: number;
  marks: number;
  grade?: string;
  gradePoint?: number;
}

/**
 * Calculate semester GPA from a list of course grades.
 *
 * GPA  = Σ(gradePoint × credits) / Σ(credits)
 * Pass requires NO 'F' grade (gradePoint === 0).
 */
export function calculateSemesterGPA(
  courses: CourseGrade[]
): {
  gpa: number;
  totalCredits: number;
  creditsEarned: number;
  hasFailed: boolean;
  grades: CourseGrade[];
} {
  let weightedSum = 0;
  let totalCredits = 0;
  let creditsEarned = 0;
  let hasFailed = false;

  const grades = courses.map((c) => {
    const { grade, point } = convertMarksToGrade(c.marks);
    if (point === 0) hasFailed = true;
    weightedSum += point * c.credits;
    totalCredits += c.credits;
    if (point > 0) creditsEarned += c.credits;

    return { ...c, grade, gradePoint: point };
  });

  const gpa = totalCredits > 0 ? weightedSum / totalCredits : 0;

  return {
    gpa: parseFloat(gpa.toFixed(2)),
    totalCredits,
    creditsEarned,
    hasFailed,
    grades,
  };
}

// ──────────────────────────────────────────────
//  CUMULATIVE GPA
// ──────────────────────────────────────────────

export interface SemesterResult {
  semester: string;
  gpa: number;
  totalCredits: number;
  grades: CourseGrade[];
}

/**
 * Calculate CGPA from an array of semester results.
 *
 * CGPA = Σ(semesterGPA × semesterCredits) / Σ(semesterCredits)
 */
export function calculateCGPA(semesters: SemesterResult[]): {
  cgpa: number;
  totalCredits: number;
  passStatus: "PASS" | "FAIL";
} {
  let totalWeightedPoints = 0;
  let totalCredits = 0;
  let anyFail = false;

  for (const sem of semesters) {
    const semResult = calculateSemesterGPA(sem.grades);
    totalWeightedPoints += semResult.gpa * semResult.totalCredits;
    totalCredits += semResult.totalCredits;
    if (semResult.hasFailed) anyFail = true;
  }

  const cgpa = totalCredits > 0 ? totalWeightedPoints / totalCredits : 0;

  return {
    cgpa: parseFloat(cgpa.toFixed(2)),
    totalCredits,
    passStatus: anyFail ? "FAIL" : "PASS",
  };
}

// ─────────────────────────────────────────────
//  TRANSCRIPT GENERATION
// ─────────────────────────────────────────────

export interface TranscriptData {
  studentName: string;
  rollNumber: string;
  department: string;
  batch: string;
  studentCGPA: number;
  totalCredits: number;
  passStatus: "PASS" | "FAIL";
  semesters: SemesterResult[];
}

/** Generate transcript-ready data */
export async function generateTranscript(
  studentId: string
): Promise<TranscriptData | null> {
  // This would normally query the database. Stubbed for reusability:

  /*  const { prisma } = await import("@/lib/prisma");

  const student = await prisma.studentProfile.findUnique({
    where: { id: studentId },
    include: {
      user: true,
      batch: { include: { department: true } },
      grades: {
        include: { course: true },
        orderBy: { semester: "asc" },
      },
    },
  });
  if (!student) return null;

  const semesters = groupGradesBySemester(student.grades);
  const { cgpa, totalCredits, passStatus } = calculateCGPA(semesters);

  return {
    studentName: `${student.user.firstName} ${student.user.lastName}`,
    rollNumber: student.rollNumber,
    department: student.batch.department.name,
    batch: student.batch.name,
    studentCGPA: cgpa,
    totalCredits,
    passStatus,
    semesters,
  };
  */

  return null; // placeholder
}
