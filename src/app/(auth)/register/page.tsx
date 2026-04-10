/**
 * ============================================================
 *  REGISTER PAGE
 * ============================================================
 *  Public registration form with role-based fields
 * ============================================================
 */
"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { GraduationCap, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerUser } from "@/server/actions/auth";

export default function RegisterPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(formData: FormData) {
    setError("");
    setSuccess("");

    startTransition(async () => {
      const result = await registerUser(formData);
      if (result.success) {
        setSuccess(result.message);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-lg space-y-8 rounded-2xl bg-white p-8 shadow-xl">
        {/* Logo */}
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
            <GraduationCap className="h-10 w-10 text-blue-600" />
          </div>
          <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900">Create Account</h2>
          <p className="mt-2 text-sm text-gray-500">Register for College ERP System</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="rounded-md bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700">
            {success} — <Link href="/login" className="underline font-medium">Go to Login</Link>
          </div>
        )}

        <form action={onSubmit} className="space-y-5">
          {/* Role Selection — Only Student allowed for public registration. Admin/Teacher accounts are created by the Admin dashboard. */}
          <input type="hidden" name="role" value="STUDENT" />

          {/* Name */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input id="firstName" name="firstName" required disabled={isPending || !!success} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input id="lastName" name="lastName" required disabled={isPending || !!success} />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" name="email" type="email" required disabled={isPending || !!success} placeholder="yourname@college.edu" />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                disabled={isPending || !!success}
                minLength={8}
                placeholder="Minimum 8 characters"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Submit */}
          <Button type="submit" disabled={isPending || !!success} className="w-full bg-blue-600 hover:bg-blue-700">
            {isPending ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating Account...</>
            ) : (
              "Register as Student"
            )}
          </Button>
        </form>

        {/* Link to Login */}
        <p className="text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="text-blue-600 hover:text-blue-500 font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
