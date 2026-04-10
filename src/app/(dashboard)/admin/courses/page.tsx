/**
 * ============================================================
 *  ADMIN COURSES PAGE
 * ============================================================
 */
"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, BookOpen, Pencil, Trash2, Users } from "lucide-react";

export default function AdminCoursesPage() {
  const user = { name: "Admin User", email: "admin@college.edu", role: "ADMIN" };
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const courses = [
    { id: "1", code: "CS101", name: "Data Structures & Algorithms", credits: 4, dept: "Computer Science", teacher: "Dr. Alice Smith", semester: 1, students: 60 },
    { id: "2", code: "CS201", name: "Database Management Systems", credits: 4, dept: "Computer Science", teacher: "Prof. Bob Johnson", semester: 3, students: 55 },
    { id: "3", code: "CS301", name: "Operating Systems", credits: 3, dept: "Computer Science", teacher: "Dr. Alice Smith", semester: 4, students: 50 },
    { id: "4", code: "CS401", name: "Machine Learning", credits: 4, dept: "Computer Science", teacher: "Dr. Sarah Lee", semester: 6, students: 45 },
    { id: "5", code: "ECE101", name: "Digital Electronics", credits: 3, dept: "Electronics", teacher: "Dr. Catherine Williams", semester: 2, students: 50 },
    { id: "6", code: "ME301", name: "Thermodynamics", credits: 4, dept: "Mechanical", teacher: "David Brown", semester: 5, students: 40 },
    { id: "7", code: "IT201", name: "Web Technologies", credits: 3, dept: "Information Technology", teacher: "Prof. Mark Chen", semester: 4, students: 65 },
    { id: "8", code: "CE101", name: "Structural Analysis", credits: 4, dept: "Civil Engineering", teacher: "Prof. Rajesh Kumar", semester: 3, students: 35 },
  ];

  const filtered = courses.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.dept.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Course Catalog</h1>
            <p className="text-gray-500 mt-1">Manage all courses, credits, and faculty assignments</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> Add Course</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[520px]">
              <DialogHeader>
                <DialogTitle>Create New Course</DialogTitle>
                <DialogDescription>Add a new course to the academic catalog.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Course Name</Label>
                    <Input id="name" placeholder="e.g., Data Structures" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="code">Course Code</Label>
                    <Input id="code" placeholder="e.g., CS101" required className="uppercase" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="credits">Credits</Label>
                    <select id="credits" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3" selected>3</option>
                      <option value="4">4</option>
                      <option value="5">5</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="semester">Semester</Label>
                    <select id="semester" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      {Array.from({ length: 8 }, (_, i) => (
                        <option key={i + 1} value={i + 1}>Semester {i + 1}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department">Department</Label>
                    <select id="department" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                      <option>Computer Science</option>
                      <option>Electronics</option>
                      <option>Mechanical</option>
                      <option>IT</option>
                      <option>Civil</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" placeholder="Brief course description" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="assignTeacher">Assign Teacher</Label>
                  <select id="assignTeacher" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="">Select Teacher</option>
                    <option>Dr. Alice Smith</option>
                    <option>Prof. Bob Johnson</option>
                    <option>Dr. Catherine Williams</option>
                  </select>
                </div>
              </div>
              <DialogFooter>
                <Button>Create Course</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search & Filter */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input placeholder="Search courses..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <select className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option>All Departments</option>
            <option>Computer Science</option>
            <option>Electronics</option>
            <option>Mechanical</option>
          </select>
          <select className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option>All Semesters</option>
            {Array.from({ length: 8 }, (_, i) => (
              <option key={i + 1} value={i + 1}>Semester {i + 1}</option>
            ))}
          </select>
        </div>

        {/* Courses Table */}
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Code</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Course Name</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Credits</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Department</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Semester</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Students</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((course) => (
                <tr key={course.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{course.code}</span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{course.name}</p>
                    <p className="text-xs text-gray-500">{course.teacher}</p>
                  </td>
                  <td className="px-4 py-3 text-center font-semibold">{course.credits}</td>
                  <td className="px-4 py-3 text-gray-700">{course.dept}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold">Sem {course.semester}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <Users className="h-3 w-3 text-gray-400" />
                      <span className="text-gray-700">{course.students}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8"><Pencil className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600 hover:text-red-700"><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t bg-gray-50">
            <p className="text-sm text-gray-500">Showing {filtered.length} courses</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
