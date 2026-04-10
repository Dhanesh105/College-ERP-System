"use client";

import { useMemo, useState, useEffect } from "react";
import { getStudentsForAttendance, getExistingAttendance } from "@/server/actions/attendance";

/**
 * Hook to fetch and manage attendance data for a specific class/batch/date
 */
export function useClassAttendance(courseId: string, batchId: string, date: string) {
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  // Stats calculation
  const stats = useMemo(() => {
    const total = Object.keys(attendance).length;
    if (total === 0) return { present: 0, absent: 0, late: 0, excused: 0, total };

    let present = 0, absent = 0, late = 0, excused = 0;
    Object.values(attendance).forEach((s) => {
      if (s === "PRESENT") present++;
      else if (s === "ABSENT") absent++;
      else if (s === "LATE") late++;
      else if (s === "EXCUSED") excused++;
    });

    return { present, absent, late, excused, total };
  }, [attendance]);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const [studentList, existingRecords] = await Promise.all([
          getStudentsForAttendance(batchId, courseId),
          getExistingAttendance(courseId, batchId, date),
        ]);

        setStudents(
          studentList.map((s: any) => ({
            id: s.userId,
            rollNumber: s.rollNumber,
            name: `${s.user.firstName} ${s.user.lastName}`,
          }))
        );

        const statusMap: Record<string, string> = {};
        Object.entries(existingRecords as Record<string, { status: string }>).forEach(([studentId, rec]) => {
          statusMap[studentId] = rec.status;
        });
        setAttendance(statusMap);
      } catch (err) {
        setError("Failed to load attendance data");
        console.error("[useClassAttendance] Error:", err);
      } finally {
        setLoading(false);
      }
    }

    if (courseId && batchId && date) {
      fetchData();
    }
  }, [courseId, batchId, date]);

  return { students, attendance, stats, loading, error, setAttendance };
}
