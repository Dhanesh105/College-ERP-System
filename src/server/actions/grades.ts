/**
 * ============================================================
 *  GRADES SERVER ACTIONS
 * ============================================================
 *  - CRUD for grades
 *  - Publish results
 *  - Generate transcripts
 * ============================================================
 */

"use server";

import { revalidatePath } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateSemesterGPA, calculateCGPA, CourseGrade, SemesterResult } from "@/utils/grading";

// Manual type definitions to avoid Prisma Client import issues
type Semester =
  | "SEMESTER_1" | "SEMESTER_2" | "SEMESTER_3" | "SEMESTER_4"
  | "SEMESTER_5" | "SEMESTER_6" | "SEMESTER_7" | "SEMESTER_8";

interface GradeEntry {
  studentId: string;
  courseId: string;
  semester: Semester;
  academicYear: string;
  internalMarks?: number;
  externalMarks?: number;
  remarks?: string;
}

type ActionResult =
  | { success: true; message: string }
  | { success: false; message: string };

// ---- Actions ----

/**
 * Bulk save grades for a course (Teacher)
 */
export async function saveGrades(
  grades: GradeEntry[]
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN", "TEACHER"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    await prisma.$transaction(async (tx: any) => {
      for (const grade of grades) {
        const totalMarks = ((grade.internalMarks ?? 0) * 0.4) + ((grade.externalMarks ?? 0) * 0.6);

        // Calculate grade letter and point
        const { grade: letter, point } = getGradeForMarks(totalMarks);

        // Upsert grade
        await tx.grade.upsert({
          where: {
            studentId_courseId_semester_academicYear: {
              studentId: grade.studentId,
              courseId: grade.courseId,
              semester: grade.semester,
              academicYear: grade.academicYear,
            },
          },
          update: {
            internalMarks: grade.internalMarks,
            externalMarks: grade.externalMarks,
            totalMarks,
            grade: letter,
            gradePoint: point,
            gpa: point,
            remarks: grade.remarks || null,
            status: "DRAFT",
            updatedAt: new Date(),
          },
          create: {
            studentId: grade.studentId,
            courseId: grade.courseId,
            semester: grade.semester,
            academicYear: grade.academicYear,
            internalMarks: grade.internalMarks,
            externalMarks: grade.externalMarks,
            totalMarks,
            grade: letter,
            gradePoint: point,
            gpa: point,
            remarks: grade.remarks || null,
            status: "DRAFT",
          },
        });
      }
    });

    revalidatePath("/teacher/grades");
    return { success: true, message: "Grades saved successfully" };
  } catch (error) {
    console.error("[saveGrades] Error:", error);
    return { success: false, message: "Failed to save grades" };
  }
}

/**
 * Publish results for a course
 */
export async function publishResults(
  courseId: string,
  semester: Semester,
  academicYear: string
): Promise<ActionResult> {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN", "TEACHER"].includes(session.user.role)) {
    return { success: false, message: "Unauthorized" };
  }

  try {
    await prisma.grade.updateMany({
      where: { courseId, semester, academicYear },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Notify students
    const grades = await prisma.grade.findMany({
      where: { courseId, semester, academicYear },
      select: { studentId: true },
    });

    for (const { studentId } of grades) {
      await prisma.notification.create({
        data: {
          userId: studentId,
          title: "Results Published",
          message: `Your results for ${courseId} (${semester}) are now available.`,
          type: "INFO",
        },
      });
    }

    revalidatePath("/teacher/grades");
    revalidatePath("/student/grades");
    return { success: true, message: "Results published successfully" };
  } catch (error) {
    console.error("[publishResults] Error:", error);
    return { success: false, message: "Failed to publish results" };
  }
}

/**
 * Get student transcript (all semesters)
 */
export async function getStudentTranscript(studentId: string) {
  const grades = await prisma.grade.findMany({
    where: {
      studentId,
      status: "PUBLISHED",
    },
    include: {
      course: { select: { name: true, code: true, credits: true } },
    },
    orderBy: [{ semester: "asc" }, { academicYear: "asc" }],
  });

  // Group by semester
  const semesterMap = new Map<string, SemesterResult>();
  grades.forEach((g: { semester: string; academicYear: string; courseId: string; totalMarks: number | null; grade: string | null; gradePoint: number | null; course: { name: string; credits: number } }) => {
    const key = `${g.semester}_${g.academicYear}`;
    if (!semesterMap.has(key)) {
      semesterMap.set(key, {
        semester: `${g.semester} - ${g.academicYear}`,
        gpa: 0,
        totalCredits: 0,
        grades: [],
      });
    }
    const sem = semesterMap.get(key)!;
    sem.grades.push({
      courseId: g.courseId,
      courseName: g.course.name,
      credits: g.course.credits,
      marks: g.totalMarks ?? 0,
      grade: g.grade ?? undefined,
      gradePoint: g.gradePoint ?? undefined,
    });
    sem.totalCredits += g.course.credits;
  });

  // Calculate GPA for each semester
  const semesters: SemesterResult[] = Array.from(semesterMap.values());
  for (const sem of semesters) {
    sem.gpa = calculateSemesterGPA(sem.grades).gpa;
  }

  // Calculate CGPA
  const { cgpa, totalCredits, passStatus } = calculateCGPA(semesters);

  return { semesters, cgpa, totalCredits, passStatus };
}

// ---- Helper Functions ----

/**
 * Convert total marks to grade letter and point (10-point scale)
 */
function getGradeForMarks(marks: number): { grade: string; point: number } {
  if (marks >= 90) return { grade: "O", point: 10 };
  if (marks >= 80) return { grade: "A+", point: 9 };
  if (marks >= 70) return { grade: "A", point: 8 };
  if (marks >= 60) return { grade: "B+", point: 7 };
  if (marks >= 55) return { grade: "B", point: 6 };
  if (marks >= 50) return { grade: "C", point: 5 };
  if (marks >= 40) return { grade: "P", point: 4 };
  return { grade: "F", point: 0 };
}

/**
 * Get grades for a course (Teacher view)
 */
export async function getCourseGrades(
  courseId: string,
  semester: Semester,
  academicYear: string
) {
  const grades = await prisma.grade.findMany({
    where: { courseId, semester, academicYear },
    include: {
      student: {
        select: {
          rollNumber: true,
          user: { select: { firstName: true, lastName: true } },
        },
      },
      course: { select: { name: true, code: true, credits: true } },
    },
    orderBy: { student: { rollNumber: "asc" } },
  });

  return grades;
}

/**
 * Get student's own grades
 */
export async function getStudentGrades(studentId: string) {
  const grades = await prisma.grade.findMany({
    where: {
      studentId,
      status: "PUBLISHED",
    },
    include: {
      course: { select: { name: true, code: true, credits: true } },
    },
    orderBy: [{ semester: "asc" }, { academicYear: "asc" }],
  });

  return grades;
}
