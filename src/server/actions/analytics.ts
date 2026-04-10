/**
 * ============================================================
 *  ANALYTICS SERVER ACTIONS (Admin Dashboard)
 * ============================================================
 *  Returns real-time aggregated data for dashboard widgets.
 * ============================================================
 */

"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { startOfYear, endOfYear, subMonths } from "date-fns";

export async function getDashboardAnalytics() {
  const session = await getServerSession(authOptions);
  if (!session || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return { error: "Unauthorized" };
  }

  const now = new Date();
  const yearStart = startOfYear(now);
  const yearEnd = endOfYear(now);

  // Parallel queries for performance
  const [
    totalStudents,
    activeStudents,
    totalTeachers,
    totalDepartments,
    totalCourses,
    recentEnrollments,
    feeStats,
    attendanceStats,
    deptStudentCounts,
    monthlyEnrollments,
  ] = await Promise.all([
    // Total students
    prisma.studentProfile.count(),

    // Active students
    prisma.studentProfile.count({ where: { status: "ACTIVE" } }),

    // Total teachers
    prisma.teacherProfile.count(),

    // Total departments
    prisma.department.count(),

    // Total courses
    prisma.course.count(),

    // Enrollments this academic year
    prisma.studentProfile.count({
      where: { admissionDate: { gte: yearStart, lte: yearEnd } },
    }),

    // Fee payment statistics
    prisma.feeRecord.groupBy({
      by: ["status"],
      _count: { status: true },
      _sum: { amount: true, amountPaid: true },
    }),

    // Average attendance stats
    prisma.attendanceRecord.groupBy({
      by: ["status"],
      _count: { status: true },
      where: { date: { gte: subMonths(now, 1) } },
    }),

    // Students per department
    prisma.department.findMany({
      select: {
        id: true,
        name: true,
        code: true,
        _count: {
          select: {
            batches: {
              where: { students: { some: { status: "ACTIVE" } } },
            },
          },
        },
        batches: {
          select: {
            _count: { select: { students: { where: { status: "ACTIVE" } } } },
          },
        },
      },
    }),

    // Monthly enrollment trend (last 12 months)
    Promise.all(
      Array.from({ length: 12 }, (_, i) => {
        const startDate = subMonths(yearStart, i);
        const endDate = subMonths(yearStart, i - 1);
        return prisma.studentProfile.count({
          where: { admissionDate: { gte: startDate, lt: endDate } },
        });
      })
    ),
  ]);

  // Process fee stats
  const feeBreakdown = feeStats.reduce(
    (acc: Record<string, any>, stat: { status: string; _count: { status: number }; _sum: { amount: number | null; amountPaid: number | null } }) => {
      acc[stat.status] = {
        count: stat._count.status,
        totalAmount: stat._sum.amount ?? 0,
        paidAmount: stat._sum.amountPaid ?? 0,
      };
      return acc;
    },
    {} as Record<string, any>
  );

  // Process attendance stats
  const totalAttendanceRecords = attendanceStats.reduce(
    (sum: number, stat: { status: string; _count: { status: number } }) => sum + stat._count.status,
    0
  );
  const presentCount =
    attendanceStats.find((s: { status: string; _count: { status: number } }) => s.status === "PRESENT")?._count.status ?? 0;
  const averageAttendanceRate =
    totalAttendanceRecords > 0
      ? ((presentCount / totalAttendanceRecords) * 100).toFixed(1)
      : "N/A";

  // Process department data
  const departmentData = deptStudentCounts.map((dept: { name: string; code: string; batches: { _count: { students: number } }[] }) => ({
    name: dept.name,
    code: dept.code,
    studentCount: dept.batches.reduce(
      (sum: number, batch: { _count: { students: number } }) => sum + batch._count.students,
      0
    ),
  }));

  return {
    summary: {
      totalStudents,
      activeStudents,
      totalTeachers,
      totalDepartments,
      totalCourses,
      recentEnrollments,
      averageAttendanceRate: `${averageAttendanceRate}%`,
    },
    fees: feeBreakdown,
    departments: departmentData,
    monthlyEnrollments,
  };
}
