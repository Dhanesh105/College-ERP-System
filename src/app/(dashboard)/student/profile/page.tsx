/**
 * ============================================================
 *  STUDENT PROFILE PAGE
 * ============================================================
 *  Personal information, documents, and quick stats
 * ============================================================
 */
"use client";

import DashboardLayout from "@/components/layout/dashboard-layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StatCard } from "@/components/ui/stat-card";
import { Users, GraduationCap, Clock, TrendingUp } from "lucide-react";

export default function StudentProfilePage() {
  const user = { name: "Alice Johnson", email: "alice@college.edu", role: "STUDENT" };

  const stats = [
    { title: "CGPA", value: "9.2", icon: TrendingUp, iconColor: "text-emerald-600", iconBg: "bg-emerald-50" },
    { title: "Credits Earned", value: "124/160", icon: GraduationCap, iconColor: "text-blue-600", iconBg: "bg-blue-50" },
    { title: "Attendance", value: "89%", icon: Clock, iconColor: "text-amber-600", iconBg: "bg-amber-50" },
    { title: "Semester", value: "6th", icon: Users, iconColor: "text-violet-600", iconBg: "bg-violet-50" },
  ];

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Profile Header */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarImage src="/avatar.jpg" />
              <AvatarFallback className="text-2xl">AJ</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Alice Johnson</h1>
              <p className="text-gray-500 mt-1">Roll No: CS001 · B.Tech Computer Science</p>
              <div className="flex gap-3 mt-3">
                <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">Batch 2022-2026</span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Personal Details */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Personal Information</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-gray-500">Email</dt>
                <dd className="font-medium mt-0.5">alice@college.edu</dd>
              </div>
              <div>
                <dt className="text-gray-500">Phone</dt>
                <dd className="font-medium mt-0.5">+1 555-0123</dd>
              </div>
              <div>
                <dt className="text-gray-500">Date of Birth</dt>
                <dd className="font-medium mt-0.5">January 15, 2004</dd>
              </div>
              <div>
                <dt className="text-gray-500">Gender</dt>
                <dd className="font-medium mt-0.5">Female</dd>
              </div>
              <div>
                <dt className="text-gray-500">Guardian</dt>
                <dd className="font-medium mt-0.5">Mr. Michael Johnson</dd>
              </div>
              <div>
                <dt className="text-gray-500">Blood Group</dt>
                <dd className="font-medium mt-0.5">O+</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold mb-4">Academic Information</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
              <div>
                <dt className="text-gray-500">Department</dt>
                <dd className="font-medium mt-0.5">Computer Science</dd>
              </div>
              <div>
                <dt className="text-gray-500">Batch</dt>
                <dd className="font-medium mt-0.5">CS-A-2022</dd>
              </div>
              <div>
                <dt className="text-gray-500">Admission Date</dt>
                <dd className="font-medium mt-0.5">August 1, 2022</dd>
              </div>
              <div>
                <dt className="text-gray-500">Expected Graduation</dt>
                <dd className="font-medium mt-0.5">May 2026</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
