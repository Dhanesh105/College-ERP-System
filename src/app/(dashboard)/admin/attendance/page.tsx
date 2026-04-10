/**
 * ============================================================
 *  ADMIN ATTENDANCE OVERVIEW PAGE
 * ============================================================
 */
"use client";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { AlertTriangle, TrendingUp, TrendingDown, Users, CheckCircle } from "lucide-react";

export default function AdminAttendancePage() {
  const user = { name: "Admin User", email: "admin@college.edu", role: "ADMIN" };

  const stats = {
    overall: { present: 87, absent: 8, late: 3, excused: 2 },
    departments: [
      { name: "Computer Science", rate: 91, students: 240, low: 12 },
      { name: "Electronics & Communication", rate: 85, students: 180, low: 18 },
      { name: "Mechanical Engineering", rate: 82, students: 150, low: 22 },
      { name: "Civil Engineering", rate: 79, students: 120, low: 28 },
      { name: "Information Technology", rate: 88, students: 200, low: 15 },
    ],
    lowAttendanceStudents: [
      { name: "John Doe", roll: "CS2401", dept: "Computer Science", rate: 58, courses: ["CS101", "CS201"] },
      { name: "Jane Smith", roll: "ECE2402", dept: "Electronics", rate: 62, courses: ["ECE101"] },
      { name: "Mike Johnson", roll: "ME2403", dept: "Mechanical", rate: 65, courses: ["ME301", "ME302"] },
      { name: "Sarah Connor", roll: "CE2404", dept: "Civil", rate: 68, courses: ["CE101"] },
      { name: "Alex Turner", roll: "ME2405", dept: "Mechanical", rate: 71, courses: ["ME301"] },
    ],
    recentActivity: [
      { teacher: "Dr. Alice Smith", course: "CS101", batch: "CS-A-2024", time: "09:15 AM", date: "Today", present: 55, total: 60 },
      { teacher: "Prof. Bob Johnson", course: "CS201", batch: "CS-A-2024", time: "10:00 AM", date: "Today", present: 48, total: 55 },
      { teacher: "Dr. Catherine Williams", course: "ECE101", batch: "ECE-A-2024", time: "11:00 AM", date: "Today", present: 42, total: 50 },
    ],
  };

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Attendance Overview</h1>
          <p className="text-gray-500 mt-1">College-wide attendance monitoring and analytics</p>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-emerald-50 p-3"><CheckCircle className="h-5 w-5 text-emerald-600" /></div>
            </div>
            <p className="text-3xl font-bold mt-3">{stats.overall.present}%</p>
            <p className="text-sm text-gray-500">Present Today</p>
            <div className="flex items-center gap-1 mt-2 text-xs text-emerald-600">
              <TrendingUp className="h-3 w-3" /> <span>+2% from last week</span>
            </div>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-red-50 p-3"><AlertTriangle className="h-5 w-5 text-red-600" /></div>
            </div>
            <p className="text-3xl font-bold mt-3">{stats.overall.absent}%</p>
            <p className="text-sm text-gray-500">Absent Today</p>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-amber-50 p-3"><Users className="h-5 w-5 text-amber-600" /></div>
            </div>
            <p className="text-3xl font-bold mt-3">95</p>
            <p className="text-sm text-gray-500">Low Attendance Students</p>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="rounded-lg bg-blue-50 p-3"><TrendingUp className="h-5 w-5 text-blue-600" /></div>
            </div>
            <p className="text-3xl font-bold mt-3">15</p>
            <p className="text-sm text-gray-500">Reports Filed Today</p>
          </div>
        </div>

        {/* Department Attendance */}
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold">Department-wise Attendance</h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Department</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Attendance Rate</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Students</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Low Attendance</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {stats.departments.map((dept) => (
                <tr key={dept.name} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium">{dept.name}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      dept.rate >= 85 ? "bg-emerald-100 text-emerald-700" :
                      dept.rate >= 75 ? "bg-amber-100 text-amber-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {dept.rate}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">{dept.students}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="rounded-full bg-red-50 text-red-600 px-2 py-0.5 text-xs font-semibold">{dept.low}</span>
                  </td>
                  <td className="px-4 py-3 w-48">
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          dept.rate >= 85 ? "bg-emerald-500" :
                          dept.rate >= 75 ? "bg-amber-500" :
                          "bg-red-500"
                        }`}
                        style={{ width: `${dept.rate}%` }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Low Attendance Students Alert */}
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b bg-red-50">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <h3 className="text-lg font-semibold text-red-800">Low Attendance Alert ({stats.lowAttendanceStudents.length} students below 75%)</h3>
            </div>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Student</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Roll #</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Department</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Attendance Rate</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Affected Courses</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {stats.lowAttendanceStudents.map((student) => (
                <tr key={student.roll} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium">{student.name}</td>
                  <td className="px-4 py-3 font-mono text-xs">{student.roll}</td>
                  <td className="px-4 py-3 text-gray-600">{student.dept}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      student.rate >= 65 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                    }`}>
                      {student.rate}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{student.courses.join(", ")}</td>
                  <td className="px-4 py-3 text-center">
                    <Button size="sm" variant="outline">Send Notice</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <div className="p-4 border-b">
            <h3 className="text-lg font-semibold">Recent Attendance Records</h3>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Teacher</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Course</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Batch</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Present / Total</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Rate</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {stats.recentActivity.map((activity, i) => (
                <tr key={i} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-medium">{activity.teacher}</td>
                  <td className="px-4 py-3 text-gray-600">{activity.course}</td>
                  <td className="px-4 py-3 text-gray-600">{activity.batch}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="text-emerald-600 font-semibold">{activity.present}</span>
                    <span className="text-gray-400"> / </span>
                    <span className="text-gray-600">{activity.total}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                      (activity.present / activity.total) * 100 >= 90 ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                    }`}>
                      {((activity.present / activity.total) * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs text-gray-500">{activity.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
