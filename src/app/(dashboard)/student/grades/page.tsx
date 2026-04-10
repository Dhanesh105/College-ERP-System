/**
 * ============================================================
 *  STUDENT GRADES PAGE
 * ============================================================
 *  View published grades, GPA, and overall performance
 * ============================================================
 */
"use client";

import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { getStudentGrades, getStudentTranscript } from "@/server/actions/grades";
import { TrendingUp, Award, BookOpen } from "lucide-react";

export default function StudentGradesPage() {
  const user = { name: "Alice Johnson", email: "alice@college.edu", role: "STUDENT" };
  const [cgpa, setCgpa] = useState(8.72);
  const [grades] = useState([
    { course: "CS101", name: "Data Structures & Algorithms", credits: 4, internal: 35, external: 52, total: 88.6, grade: "A+", gp: 9 },
    { course: "CS102", name: "Discrete Mathematics", credits: 3, internal: 30, external: 48, total: 81.0, grade: "A", gp: 8 },
    { course: "CS103", name: "Digital Logic Design", credits: 3, internal: 32, external: 50, total: 83.6, grade: "A", gp: 8 },
    { course: "CS104", name: "Programming in C", credits: 4, internal: 37, external: 54, total: 91.6, grade: "O", gp: 10 },
    { course: "CS105", name: "Engineering Physics", credits: 3, internal: 28, external: 45, total: 76.6, grade: "B+", gp: 7 },
  ]);

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Grades</h1>
          <p className="text-gray-500 mt-1">Academic performance and semester results</p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4">
            <div className="rounded-lg bg-emerald-50 p-3"><TrendingUp className="h-6 w-6 text-emerald-600" /></div>
            <div>
              <p className="text-sm text-gray-500">CGPA</p>
              <p className="text-2xl font-bold">{cgpa.toFixed(2)}</p>
            </div>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4">
            <div className="rounded-lg bg-blue-50 p-3"><Award className="h-6 w-6 text-blue-600" /></div>
            <div>
              <p className="text-sm text-gray-500">SGPA</p>
              <p className="text-2xl font-bold">8.45</p>
            </div>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm flex items-center gap-4">
            <div className="rounded-lg bg-violet-50 p-3"><BookOpen className="h-6 w-6 text-violet-600" /></div>
            <div>
              <p className="text-sm text-gray-500">Credits Earned</p>
              <p className="text-2xl font-bold">17 / 24</p>
            </div>
          </div>
        </div>

        {/* Grades Table */}
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Code</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Course</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Credits</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Internal / 40</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">External / 60</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Total</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Grade</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">GP</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {grades.map((g) => (
                <tr key={g.course} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-xs">{g.course}</td>
                  <td className="px-4 py-3 font-medium">{g.name}</td>
                  <td className="px-4 py-3 text-center">{g.credits}</td>
                  <td className="px-4 py-3 text-center">{g.internal}</td>
                  <td className="px-4 py-3 text-center">{g.external}</td>
                  <td className="px-4 py-3 text-center font-semibold">{g.total}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      g.gp === 10 ? "bg-emerald-100 text-emerald-700" :
                      g.gp >= 8 ? "bg-blue-100 text-blue-700" :
                      g.gp >= 6 ? "bg-amber-100 text-amber-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {g.grade}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center font-mono">{g.gp}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-gray-50">
              <tr>
                <td colSpan={2} className="px-4 py-3 text-sm font-semibold">Semester Totals</td>
                <td className="px-4 py-3 text-center font-semibold">17</td>
                <td colSpan={3}></td>
                <td className="px-4 py-3 text-center font-semibold">SGPA</td>
                <td className="px-4 py-3 text-center font-bold">8.45</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
