/**
 * ============================================================
 *  DASHBOARD LAYOUT (Route Group)
 * ============================================================
 *  Wraps all /admin, /teacher, /student pages with the sidebar layout.
 *  Fetches the session server-side so every child page gets user info.
 * ============================================================
 */

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardLayout from "@/components/layout/dashboard-layout";

export default async function DashboardLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const user = {
    name: `${session.user.name ?? "User"}`,
    email: session.user.email ?? "",
    role: session.user.role ?? "STUDENT",
    avatar: undefined,
  };

  return <DashboardLayout user={user}>{children}</DashboardLayout>;
}
