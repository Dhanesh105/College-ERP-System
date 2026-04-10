/**
 * ============================================================
 *  ADMIN ANALYTICS DASHBOARD
 * ============================================================
 *  Real-time overview of college metrics: students, courses,
 *  attendance, fees, and department distribution.
 * ============================================================
 */
"use client";

import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import {
  Users,
  BookOpen,
  GraduationCap,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { getDashboardAnalytics } from "@/server/actions/analytics";

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardAnalytics().then((data) => {
      // @ts-ignore
      setAnalytics(data);
      setLoading(false);
    });
  }, []);

  const user = { name: "Admin User", email: "admin@college.edu", role: "ADMIN" };

  if (loading) {
    return (
      <DashboardLayout user={user}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </DashboardLayout>
    );
  }

  const summary = analytics?.summary || {};
  const departments = analytics?.departments || [];
  const fees = analytics?.fees || {};

  // Stat cards configuration
  const statCards = [
    {
      title: "Total Students",
      value: summary.totalStudents || 0,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
      change: summary.recentEnrollments,
      changeLabel: "new enrollment",
    },
    {
      title: "Total Teachers",
      value: summary.totalTeachers || 0,
      icon: GraduationCap,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50",
    },
    {
      title: "Total Courses",
      value: summary.totalCourses || 0,
      icon: BookOpen,
      color: "text-violet-600",
      bgColor: "bg-violet-50",
    },
    {
      title: "Avg Attendance",
      value: summary.averageAttendanceRate || "N/A",
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-50",
    },
    {
      title: "Departments",
      value: summary.totalDepartments || 0,
      icon: TrendingUp,
      color: "text-rose-600",
      bgColor: "bg-rose-50",
    },
    {
      title: "Fee Collection",
      value: fees.PAID ? `${(fees.PAID.paidAmount / (fees.PAID.totalAmount || 1) * 100).toFixed(0)}%` : "N/A",
      icon: DollarSign,
      color: "text-teal-600",
      bgColor: "bg-teal-50",
    },
  ];

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-500 mt-1">Real-time overview of college operations</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">Export Report</Button>
            <Button>Generate PDF</Button>
          </div>
        </div>

        {/* Stat Cards Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {statCards.map((stat) => (
            <div
              key={stat.title}
              className="rounded-xl border bg-white p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <p className="text-3xl font-bold mt-2">{stat.value}</p>
                </div>
                <div className={`rounded-lg p-3 ${stat.bgColor}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
              </div>
              {stat.change && stat.change > 0 && (
                <div className="flex items-center gap-1 mt-3 text-sm text-emerald-600">
                  <ArrowUpRight className="h-4 w-4" />
                  <span>{stat.change} {stat.changeLabel} this year</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Department & Fee Distribution */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Department Student Distribution */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Distribution by Department</h3>
            <div className="space-y-4">
              {departments.map((dept: any) => (
                <div key={dept.code} className="flex items-center">
                  <div className="w-32 text-sm font-medium text-gray-700">{dept.name}</div>
                  <div className="flex-1 ml-4">
                    <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${(dept.studentCount / Math.max(...departments.map((d: any) => d.studentCount), 1)) * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="ml-4 text-sm font-medium text-gray-900 w-12 text-right">
                    {dept.studentCount}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Fee Collection Status */}
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Fee Collection Status</h3>
            <div className="space-y-4">
              {Object.entries(fees).map(([status, data]: [string, any]) => (
                <div key={status} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${
                      status === 'PAID' ? 'bg-emerald-500' :
                      status === 'PENDING' ? 'bg-amber-500' :
                      status === 'OVERDUE' ? 'bg-red-500' : 'bg-gray-400'
                    }`} />
                    <span className="text-sm font-medium text-gray-700">{status}</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{data.count} students</p>
                    <p className="text-xs text-gray-500">₹{data.paidAmount?.toLocaleString() || 0}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Low Attendance Warning */}
            <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Low Attendance Warning</p>
                  <p className="text-xs text-amber-600 mt-0.5">23 students have attendance below 75%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
