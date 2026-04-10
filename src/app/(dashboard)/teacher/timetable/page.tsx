/**
 * ============================================================
 *  TEACHER TIMETABLE PAGE
 * ============================================================
 */
"use client";

import { useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { cn } from "@/lib/utils";

const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function TeacherTimetablePage() {
  const user = { name: "Dr. Alice Smith", email: "alice@college.edu", role: "TEACHER" };

  // Mock timetable data
  const [timetable] = useState<Record<string, string>>({
    "Monday-09:00": "CS101 · CS-A-2024 · Room 101",
    "Wednesday-11:00": "CS101 · CS-B-2024 · Room 101",
    "Monday-14:00": "CS201 · CS-A-2024 · Room 102",
    "Tuesday-10:00": "CS101 · CS-A-2024 · Lab 1",
    "Thursday-10:00": "CS201 · CS-B-2024 · Room 102",
    "Friday-09:00": "CS101 · CS-A-2024 · Room 101",
  });

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Timetable</h1>
          <p className="text-gray-500 mt-1">Current academic week schedule</p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 p-3 rounded-lg bg-gray-50">
          <div className="flex items-center gap-2 text-sm">
            <span className="w-4 h-4 rounded bg-blue-100 border border-blue-300" />
            <span>Lecture</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-4 h-4 rounded bg-amber-100 border border-amber-300" />
            <span>Lab</span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-4 h-4 rounded bg-gray-100 border border-gray-300" />
            <span>Free Period</span>
          </div>
        </div>

        {/* Timetable Grid */}
        <div className="rounded-xl border bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[800px]">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-3 py-3 text-left font-medium text-gray-500 w-24">Time</th>
                {DAYS.map((day) => (
                  <th key={day} className="px-3 py-3 text-center font-medium text-gray-500">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {TIME_SLOTS.map((time) => (
                <tr key={time} className="hover:bg-gray-50/50">
                  <td className="px-3 py-3 font-mono text-xs text-gray-500 font-semibold border-r">
                    {time}
                  </td>
                  {DAYS.map((day) => {
                    const key = `${day}-${time}`;
                    const slot = timetable[key];
                    const isLab = slot?.includes("Lab");

                    return (
                      <td key={key} className="px-2 py-2 text-center">
                        {slot ? (
                          <div className={cn(
                            "p-3 rounded-lg text-xs border transition-all",
                            isLab
                              ? "bg-amber-50 border-amber-200 text-amber-900"
                              : "bg-blue-50 border-blue-200 text-blue-900"
                          )}>
                            <p className="font-semibold">{slot.split("·")[0]}</p>
                            <p className="opacity-75 mt-0.5">{slot.split("·")[1]}</p>
                            <p className="opacity-60 mt-0.5">{slot.split("·")[2]}</p>
                          </div>
                        ) : (
                          <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-400">
                            Free
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Course Summary */}
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-4">Course Summary</h3>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { course: "CS101", name: "Data Structures", batches: "CS-A, CS-B", hours: 12, room: "101" },
              { course: "CS201", name: "Database Systems", batches: "CS-A, CS-B", hours: 8, room: "102" },
            ].map((c) => (
              <div key={c.course} className="rounded-lg border p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-sm font-bold text-blue-600">{c.course}</span>
                  <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">{c.hours} hrs/week</span>
                </div>
                <p className="text-sm font-medium">{c.name}</p>
                <p className="text-xs text-gray-500 mt-1">Batches: {c.batches} · Room: {c.room}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
