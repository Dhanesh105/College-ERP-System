/**
 * ============================================================
 *  TEACHER ATTENDANCE MARKING PAGE
 * ============================================================
 *  Allows teachers to select course/batch/date and mark attendance
 *  for all students.
 * ============================================================
 */
"use client";

import { useState, useTransition } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { markAttendance, getStudentsForAttendance, getExistingAttendance } from "@/server/actions/attendance";
import { Loader2, CheckCircle2, AlertTriangle, UserCheck, UserX } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TeacherAttendancePage() {
  const user = { name: "Dr. Smith", email: "teacher@college.edu", role: "TEACHER" };
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ success: boolean; message: string; alerts?: string[] } | null>(null);

  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);

  // Mock students — replace with server call
  const [students, setStudents] = useState<any[]>([
    { id: "1", rollNumber: "CS001", name: "Alice Johnson", email: "alice@college.edu" },
    { id: "2", rollNumber: "CS002", name: "Bob Williams", email: "bob@college.edu" },
    { id: "3", rollNumber: "CS003", name: "Charlie Brown", email: "charlie@college.edu" },
    { id: "4", rollNumber: "CS004", name: "Diana Ross", email: "diana@college.edu" },
    { id: "5", rollNumber: "CS005", name: "Eve Davis", email: "eve@college.edu" },
  ]);

  // { studentId: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED" }
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [remarks, setRemarks] = useState<Record<string, string>>({});

  // Initialize attendance as PRESENT for all
  function initializeAttendance() {
    const initial: Record<string, string> = {};
    students.forEach((s) => (initial[s.id] = "PRESENT"));
    setAttendance(initial);
  }

  function updateStatus(studentId: string, status: string) {
    setAttendance((prev) => ({ ...prev, [studentId]: status }));
  }

  function markAllPresent() {
    const updated: Record<string, string> = {};
    students.forEach((s) => (updated[s.id] = "PRESENT"));
    setAttendance(updated);
  }

  function markAllAbsent() {
    const updated: Record<string, string> = {};
    students.forEach((s) => (updated[s.id] = "ABSENT"));
    setAttendance(updated);
  }

  function handleSubmit() {
    setResult(null);
    startTransition(async () => {
      const res = await markAttendance({
        courseId,
        batchId,
        date,
        attendance: attendance as any,
        remarks,
      });
      setResult(res);
    });
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Mark Attendance</h1>
          <p className="text-gray-500 mt-1">Select course, batch, and date to record student attendance.</p>
        </div>

        {/* Filters */}
        <div className="rounded-xl border bg-white p-6 shadow-sm space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <Label htmlFor="course">Course</Label>
              <select
                id="course"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select Course</option>
                <option value="CS101">CS101 — Data Structures</option>
                <option value="CS201">CS201 — Algorithms</option>
                <option value="CS301">CS301 — Database Systems</option>
              </select>
            </div>
            <div>
              <Label htmlFor="batch">Batch</Label>
              <select
                id="batch"
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">Select Batch</option>
                <option value="CS-A-2024">CS-A-2024</option>
                <option value="CS-B-2024">CS-B-2024</option>
              </select>
            </div>
            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <Button onClick={initializeAttendance} variant="outline">
            Fetch Students & Start
          </Button>
        </div>

        {/* Result Alert */}
        {result && (
          <div
            className={`rounded-lg border p-4 ${
              result.success
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            <div className="flex items-center gap-2">
              {result.success ? (
                <CheckCircle2 className="h-5 w-5" />
              ) : (
                <AlertTriangle className="h-5 w-5" />
              )}
              <p className="font-medium">{result.message}</p>
            </div>
            {result.alerts && result.alerts.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-sm">
                {result.alerts.map((alert: string, i: number) => (
                  <li key={i}>{alert}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Attendance Form */}
        {Object.keys(attendance).length > 0 && (
          <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
            {/* Quick Actions */}
            <div className="flex items-center justify-between p-4 border-b bg-gray-50">
              <span className="text-sm font-medium text-gray-700">
                {students.length} students
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={markAllPresent}>
                  <UserCheck className="mr-1 h-4 w-4 text-emerald-600" /> All Present
                </Button>
                <Button size="sm" variant="outline" onClick={markAllAbsent}>
                  <UserX className="mr-1 h-4 w-4 text-red-600" /> All Absent
                </Button>
              </div>
            </div>

            {/* Students Table */}
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Roll #</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Student Name</th>
                  <th className="px-4 py-3 text-center font-medium text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-500">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {students.map((student) => {
                  const currentStatus = attendance[student.id];
                  return (
                    <tr key={student.id} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 font-mono text-xs">{student.rollNumber}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-center gap-1.5">
                          {["PRESENT", "ABSENT", "LATE", "EXCUSED"].map((status) => (
                            <button
                              key={status}
                              onClick={() => updateStatus(student.id, status)}
                              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                                currentStatus === status
                                  ? status === "PRESENT"
                                    ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    : status === "ABSENT"
                                    ? "bg-red-100 text-red-700 border border-red-200"
                                    : status === "LATE"
                                    ? "bg-amber-100 text-amber-700 border border-amber-200"
                                    : "bg-blue-100 text-blue-700 border border-blue-200"
                                  : "bg-gray-100 text-gray-500 border border-gray-200 hover:bg-gray-200"
                              }`}
                            >
                              {status.slice(0, 1)}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder="Optional..."
                          className="w-full rounded border border-gray-200 px-2 py-1 text-xs"
                          value={remarks[student.id] || ""}
                          onChange={(e) =>
                            setRemarks((prev) => ({ ...prev, [student.id]: e.target.value }))
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Submit */}
            <div className="p-4 border-t bg-gray-50 flex justify-end">
              <Button
                onClick={handleSubmit}
                disabled={isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Attendance"
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
