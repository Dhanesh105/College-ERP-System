/**
 * ============================================================
 *  TEACHER GRADES PAGE
 * ============================================================
 *  Bulk grade entry for a course, with automatic GPA calculation
 * ============================================================
 */
"use client";

import { useState, useTransition } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { saveGrades } from "@/server/actions/grades";
import { convertMarksToGrade } from "@/utils/grading";
import { Loader2, CheckCircle2 } from "lucide-react";

// Mock student list
const MOCK_STUDENTS = [
  { id: "s1", rollNumber: "CS001", name: "Alice Johnson" },
  { id: "s2", rollNumber: "CS002", name: "Bob Williams" },
  { id: "s3", rollNumber: "CS003", name: "Charlie Brown" },
  { id: "s4", rollNumber: "CS004", name: "Diana Ross" },
  { id: "s5", rollNumber: "CS005", name: "Eve Davis" },
];

const COURSE_CREDITS = 4;

type GradeEntry = {
  studentId: string;
  internalMarks: number | null;
  externalMarks: number | null;
};

export default function TeacherGradesPage() {
  const user = { name: "Dr. Smith", email: "teacher@college.edu", role: "TEACHER" };
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [grades, setGrades] = useState<GradeEntry[]>(() =>
    MOCK_STUDENTS.map((s) => ({ studentId: s.id, internalMarks: null, externalMarks: null }))
  );

  const updateMark = (idx: number, which: "internalMarks" | "externalMarks", value: number) => {
    setGrades((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [which]: value };
      return copy;
    });
    setSaved(false);
  };

  // Weighted total: 40 %  internal + 60 % external
  const totalMarks = (entry: GradeEntry) => {
    const i = entry.internalMarks ?? 0;
    const e = entry.externalMarks ?? 0;
    return i * 0.4 + e * 0.6;
  };

  function handleSave() {
    setSaved(false);
    startTransition(async () => {
      const payload = grades.map((g) => ({
        studentId: g.studentId,
        courseId: "CS101",
        semester: "SEMESTER_1",
        academicYear: "2024-2025",
        internalMarks: g.internalMarks ?? undefined,
        externalMarks: g.externalMarks ?? undefined,
      }));

      const res = await saveGrades(payload as any);
      if (res.success) setSaved(true);
    });
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Grade Entry — CS101</h1>
          <p className="text-gray-500 mt-1">Enter internal (max 40) &amp; external (max 60) marks</p>
        </div>

        {saved && (
          <div className="rounded-lg border bg-emerald-50 p-4 text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5" /> Grades saved successfully.
          </div>
        )}

        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Roll #</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Name</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Internal / 40</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">External / 60</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Total / 100</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Grade</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">GP</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {grades.map((entry, idx) => {
                const t = totalMarks(entry);
                const { grade, point } = convertMarksToGrade(t);
                return (
                  <tr key={entry.studentId} className="hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-mono text-xs">{MOCK_STUDENTS[idx].rollNumber}</td>
                    <td className="px-4 py-3 font-medium">{MOCK_STUDENTS[idx].name}</td>
                    <td className="px-4 py-3 text-center">
                      <Input
                        type="number"
                        min={0}
                        max={40}
                        value={entry.internalMarks ?? ""}
                        onChange={(e) => updateMark(idx, "internalMarks", +e.target.value)}
                        className="w-20 text-center"
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Input
                        type="number"
                        min={0}
                        max={60}
                        value={entry.externalMarks ?? ""}
                        onChange={(e) => updateMark(idx, "externalMarks", +e.target.value)}
                        className="w-20 text-center"
                      />
                    </td>
                    <td className="px-4 py-3 text-center font-semibold">{t.toFixed(1)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        point === 0
                          ? "bg-red-100 text-red-700"
                          : point >= 8
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}>
                        {grade}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center font-mono">{point}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="p-4 border-t bg-gray-50 flex justify-end">
            <Button onClick={handleSave} disabled={isPending} className="bg-blue-600 hover:bg-blue-700">
              {isPending ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…</>
              ) : (
                "Save Grades"
              )}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
