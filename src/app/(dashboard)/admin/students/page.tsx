"use client";

import { useState, useTransition } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { getStudents, createStudent } from "@/server/actions/student";
import { Plus, Search, Pencil, Trash2, Eye } from "lucide-react";

export default function AdminStudentsPage() {
  const user = { name: "Admin User", email: "admin@college.edu", role: "ADMIN" };
  const [isPending, startTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // Mock student data
  const [students] = useState([
    { id: "1", roll: "CS001", name: "Alice Johnson", email: "alice@college.edu", dept: "Computer Science", year: "3rd", status: "ACTIVE" },
    { id: "2", roll: "CS002", name: "Bob Williams", email: "bob@college.edu", dept: "Computer Science", year: "3rd", status: "ACTIVE" },
    { id: "3", roll: "CS003", name: "Charlie Brown", email: "charlie@college.edu", dept: "Computer Science", year: "2nd", status: "ACTIVE" },
    { id: "4", roll: "CS004", name: "Diana Ross", email: "diana@college.edu", dept: "Electronics", year: "4th", status: "GRADUATED" },
    { id: "5", roll: "CS005", name: "Eve Davis", email: "eve@college.edu", dept: "Mechanical", year: "1st", status: "ACTIVE" },
  ]);

  const filtered = students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.roll.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  function handleCreate(formData: FormData) {
    startTransition(async () => {
      await createStudent(formData);
      setDialogOpen(false);
    });
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Student Management</h1>
            <p className="text-gray-500 mt-1">Manage all student records and profiles</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
                <DialogDescription>Fill in student details to create a new record.</DialogDescription>
              </DialogHeader>
              <form action={handleCreate}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">First Name</Label>
                      <Input id="firstName" name="firstName" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input id="lastName" name="lastName" required />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="rollNumber">Roll Number</Label>
                      <Input id="rollNumber" name="rollNumber" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="departmentId">Department</Label>
                      <select name="departmentId" id="departmentId" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        <option value="">Select Department</option>
                        <option value="CS">Computer Science</option>
                        <option value="ECE">Electronics</option>
                        <option value="ME">Mechanical</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="dateOfBirth">Date of Birth</Label>
                      <Input id="dateOfBirth" name="dateOfBirth" type="date" required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="gender">Gender</Label>
                      <select name="gender" id="gender" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Creating..." : "Create Student"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search by name, roll number, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <select className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option>All Departments</option>
            <option>Computer Science</option>
            <option>Electronics</option>
            <option>Mechanical</option>
          </select>
          <select className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
            <option>All Status</option>
            <option>Active</option>
            <option>Graduated</option>
            <option>Dropped</option>
          </select>
        </div>

        {/* Students Table */}
        <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr className="border-b">
                <th className="px-4 py-3 text-left font-medium text-gray-500">Roll #</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Student</th>
                <th className="px-4 py-3 text-left font-medium text-gray-500">Department</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Year</th>
                <th className="px-4 py-3 text-center font-medium text-gray-500">Status</th>
                <th className="px-4 py-3 text-right font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-xs">{student.roll}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-700">{student.dept}</td>
                  <td className="px-4 py-3 text-center text-gray-700">{student.year}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      student.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-700"
                        : student.status === "GRADUATED"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-red-100 text-red-700"
                    }`}>
                      {student.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" className="h-8 w-8">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8">
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-8 w-8 text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
            <p className="text-sm text-gray-500">Showing {filtered.length} of {students.length} students</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled>Previous</Button>
              <Button size="sm" variant="outline">Next</Button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
