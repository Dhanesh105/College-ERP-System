/**
 * ============================================================
 *  ADMIN DEPARTMENTS PAGE
 * ============================================================
 */
"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, GraduationCap, Users, BookOpen, Pencil, Trash2 } from "lucide-react";

export default function AdminDepartmentsPage() {
  const user = { name: "Admin User", email: "admin@college.edu", role: "ADMIN" };
  const [dialogOpen, setDialogOpen] = useState(false);

  const departments = [
    { id: "1", name: "Computer Science", code: "CS", description: "Department of Computer Science and Engineering", hod: "Dr. Alice Smith", students: 240, teachers: 12, courses: 24, batches: 8 },
    { id: "2", name: "Electronics & Communication", code: "ECE", description: "Department of ECE", hod: "Dr. Catherine Williams", students: 180, teachers: 10, courses: 20, batches: 6 },
    { id: "3", name: "Mechanical Engineering", code: "ME", description: "Department of Mechanical Engineering", hod: "Prof. Rajesh Kumar", students: 150, teachers: 8, courses: 18, batches: 6 },
    { id: "4", name: "Civil Engineering", code: "CE", description: "Department of Civil Engineering", hod: "TBD", students: 120, teachers: 7, courses: 16, batches: 4 },
    { id: "5", name: "Information Technology", code: "IT", description: "Department of Information Technology", hod: "Dr. Priya Singh", students: 200, teachers: 11, courses: 22, batches: 8 },
  ];

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Departments</h1>
            <p className="text-gray-500 mt-1">Manage academic departments and their structure</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Department</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Department</DialogTitle>
                <DialogDescription>Add a new academic department to the system.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Department Name</Label>
                  <Input id="name" placeholder="e.g., Computer Science" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="code">Department Code</Label>
                  <Input id="code" placeholder="e.g., CS" maxLength={4} required className="uppercase" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" placeholder="Brief department description" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hod">Head of Department (HOD)</Label>
                  <select id="hod" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">Select HOD</option>
                    <option>Dr. Alice Smith</option>
                    <option>Prof. Bob Johnson</option>
                    <option>Dr. Catherine Williams</option>
                  </select>
                </div>
              </div>
              <DialogFooter>
                <Button>Create Department</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-3"><GraduationCap className="h-6 w-6 text-blue-600" /></div>
              <div>
                <p className="text-sm text-gray-500">Total Students</p>
                <p className="text-2xl font-bold">890</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-3"><Users className="h-6 w-6 text-emerald-600" /></div>
              <div>
                <p className="text-sm text-gray-500">Total Teachers</p>
                <p className="text-2xl font-bold">48</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-violet-50 p-3"><BookOpen className="h-6 w-6 text-violet-600" /></div>
              <div>
                <p className="text-sm text-gray-500">Total Courses</p>
                <p className="text-2xl font-bold">100</p>
              </div>
            </div>
          </div>
        </div>

        {/* Department Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          {departments.map((dept) => (
            <div key={dept.id} className="rounded-xl border bg-white shadow-sm overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-700">{dept.code}</span>
                      <h3 className="text-lg font-semibold text-gray-900">{dept.name}</h3>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{dept.description}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8"><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-600">HOD: <span className="font-medium">{dept.hod}</span></p>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-3">
                  <div className="rounded-lg bg-blue-50 p-3 text-center">
                    <p className="text-lg font-bold text-blue-700">{dept.students}</p>
                    <p className="text-xs text-blue-600">Students</p>
                  </div>
                  <div className="rounded-lg bg-emerald-50 p-3 text-center">
                    <p className="text-lg font-bold text-emerald-700">{dept.teachers}</p>
                    <p className="text-xs text-emerald-600">Teachers</p>
                  </div>
                  <div className="rounded-lg bg-violet-50 p-3 text-center">
                    <p className="text-lg font-bold text-violet-700">{dept.courses}</p>
                    <p className="text-xs text-violet-600">Courses</p>
                  </div>
                  <div className="rounded-lg bg-amber-50 p-3 text-center">
                    <p className="text-lg font-bold text-amber-700">{dept.batches}</p>
                    <p className="text-xs text-amber-600">Batches</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
