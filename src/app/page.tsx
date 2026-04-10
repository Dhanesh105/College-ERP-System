/**
 * ============================================================
 *  ROOT REDIRECT
 * ============================================================
 *  Redirects users from "/" to "/login" to prevent 404
 * ============================================================
 */

import { redirect } from "next/navigation";

export default function Home() {
  redirect("/login");
}
