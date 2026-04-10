/**
 * ============================================================
 *  STUDENT ATTENDANCE PAGE
 * ============================================================
 */
"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Calendar, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";

export default function StudentAttendancePage() {
  const user = { name: "Alice Johnson", email: "alice@college.edu", role: "STUDENT" };

  const attendanceData = [
    { course: "CS101", name: "Data Structures & Algorithms", teacher: "Dr. Alice Smith", present: 42, total: 48, rate: 88, status: "good" },
    { course: "CS201", name: "Database Management Systems", teacher: "Prof. Bob Johnson", present: 38, total: 48, rate: 79, status: "warning" },
    { course: "CS301", name: "Operating Systems", teacher: "Dr. Smith", present: 35, total: 48, rate: 73, status: "danger" },
    { course: "CS401", name: "Machine Learning", teacher: "Dr. Sarah Lee", present: 44, total: 48, rate: 92, status: "good" },
    { course: "CS402", name: "Software Engineering", teacher: "Prof. Mark Chen", present: 40, total: 48, rate: 83, status: "good" },
  ];

  const monthlyData = [
    { month: "September", rate: 95 },
    { month: "October", rate: 88 },
    { month: "November", rate: 82 },
    { month: "December", rate: 87 },
    { month: "January", rate: 91 },
    { month: "February", rate: 86 },
  ];

  const overallRate = Math.round(
    attendanceData.reduce((sum, a) => sum + a.rate, 0) / attendanceData.length
  );
  const lowAttendanceCourses = attendanceData.filter((a) => a.rate < 75);

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Attendance</h1>
          <p className="text-gray-500 mt-1">Track your course-wise and monthly attendance</p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="rounded-lg bg-blue-50 p-3"><Calendar className="h-5 w-5 text-blue-600" /></div>
            </div>
            <p className="text-3xl font-bold">{overallRate}%</p>
            <p className="text-sm text-gray-500">Overall Attendance</p>
            <div className="flex items-center gap-1 mt-2 text-sm text-emerald-600">
              <TrendingUp className="h-4 w-4" /> <span>Above 75% threshold</span>
            </div>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="rounded-lg bg-emerald-50 p-3"><CheckCircle className="h-5 w-5 text-emerald-600" /></div>
            </div>
            <p className="text-3xl font-bold">{attendanceData.filter((a) => a.status === "good").length}</p>
            <p className="text-sm text-gray-500">Courses with Good Attendance</p>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="rounded-lg bg-red-50 p-3"><AlertTriangle className="h-5 w-5 text-red-600" /></div>
            </div>
            <p className="text-3xl font-bold">{lowAttendanceCourses.length}</p>
            <p className="text-sm text-gray-500">Courses Below 75%</p>
            {lowAttendanceCourses.length > 0 && (
              <p className="text-xs text-red-500 mt-1">May require improvement</p>
            )}
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Monthly Attendance Trend</h3>
          <div className="space-y-3">
            {monthlyData.map((m) => (
              <div key={m.month} className="flex items-center gap-3">
                <span className="text-sm text-gray-600 w-24">{m.month}</span>
                <div className="flex-1">
                  <div className="h-6 rounded-full bg-gray-100 overflow-hidden relative">
                    <div
                      className={`h-full rounded-full flex items-center justify-end px-2 text-xs font-bold text-white transition-all ${
                        m.rate >= 90 ? "bg-emerald-500" : m.rate >= 75 ? "bg-blue-500" : "bg-red-500"
                      }`}
                      style={{ width: `${m.rate}%` }}
                    >
                      {m.rate}%
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Course-wise Attendance */}
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold">Course-wise Attendance</h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Code</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Course</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Teacher</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Present / Total</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Percentage</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {attendanceData.map((a) => (
                <tr key={a.course} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{a.course}</span>
                  </td>
                  <td className="px-4 py-3 font-medium">{a.name}</td>
                  <td className="px-4 py-3 text-gray-600 text-sm">{a.teacher}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-emerald-600 font-semibold">{a.present}</span>
                    <span className="text-gray-400"> / </span>
                    <span className="text-gray-600">{a.total}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center gap-2 justify-center">
                      <div className="w-20 h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            a.rate >= 90 ? "bg-emerald-500" : a.rate >= 75 ? "bg-amber-500" : "bg-red-500"
                          }`}
                          style={{ width: `${a.rate}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold w-8 text-right">{a.rate}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {a.status === "good" && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">✓ Good</span>
                    )}
                    {a.status === "warning" && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700">⚠ Warning</span>
                    )}
                    {a.status === "danger" && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">✗ Low</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
