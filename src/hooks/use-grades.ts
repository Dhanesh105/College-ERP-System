"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { getStudentGrades, getStudentTranscript, getCourseGrades } from "@/server/actions/grades";

/**
 * Hook for fetching student grades and transcript data
 */
export function useStudentGrades(studentId: string) {
  const [grades, setGrades] = useState<any[]>([]);
  const [semesters, setSemesters] = useState<any[]>([]);
  const [cgpa, setCgpa] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchGrades() {
      setLoading(true);
      try {
        // Fetch transcript for full history + CGPA
        const transcript = await getStudentTranscript(studentId);
        if (transcript && "semesters" in transcript) {
          setCgpa(transcript.cgpa);
          setSemesters(transcript.semesters);
          // Flatten grades for simple table views
          const allGrades = transcript.semesters.flatMap((sem: any) => sem.grades);
          setGrades(allGrades);
        }
      } catch (err) {
        console.error("[useStudentGrades] Error:", err);
      } finally {
        setLoading(false);
      }
    }

    if (studentId) fetchGrades();
  }, [studentId]);

  return { grades, semesters, cgpa, loading };
}

/**
 * Hook for fetching course grades (Teacher View)
 */
export function useCourseGrades(courseId: string, semester: string, year: string) {
  const [grades, setGrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCourseGrades(courseId, semester as any, year);
      setGrades(data);
    } catch (err) {
      console.error("[useCourseGrades] Error:", err);
    } finally {
      setLoading(false);
    }
  }, [courseId, semester, year]);

  useEffect(() => {
    if (courseId && semester && year) {
      fetchData();
    }
  }, [courseId, semester, year, fetchData]);

  return { grades, loading, refresh: fetchData };
}

/**
 * Hook for calculating real-time grade changes before saving
 */
export function useGradeCalculator() {
  const [internalMarks, setInternalMarks] = useState(0);
  const [externalMarks, setExternalMarks] = useState(0);

  const totalMarks = useMemo(() => {
    return (internalMarks * 0.4) + (externalMarks * 0.6);
  }, [internalMarks, externalMarks]);

  const { grade, point } = useMemo(() => {
    if (totalMarks >= 90) return { grade: "O", point: 10 };
    if (totalMarks >= 80) return { grade: "A+", point: 9 };
    if (totalMarks >= 70) return { grade: "A", point: 8 };
    if (totalMarks >= 60) return { grade: "B+", point: 7 };
    if (totalMarks >= 50) return { grade: "B", point: 6 };
    if (totalMarks >= 40) return { grade: "C", point: 5 };
    return { grade: "F", point: 0 };
  }, [totalMarks]);

  return {
    internalMarks, setInternalMarks,
    externalMarks, setExternalMarks,
    totalMarks, grade, point
  };
}
