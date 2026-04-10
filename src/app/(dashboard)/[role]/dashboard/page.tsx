"use client";

import DashboardLayout from "@/components/layout/dashboard-layout";

export default function DashboardPage({ params }: { params: { role: string } }) {
  // Placeholder: role-based dashboard data
  const user = {
    name: "Demo User",
    email: "demo@example.com",
    role: params.role?.toUpperCase() || "ADMIN",
    avatar: "",
  };

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Welcome to College ERP</h1>
        <p className="text-muted-foreground">Use the sidebar to navigate between modules.</p>
      </div>
    </DashboardLayout>
  );
}
