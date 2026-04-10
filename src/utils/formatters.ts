/**
 * ============================================================
 *  DATE & FORMATTING UTILITIES
 * ============================================================
 *  Consistent formatting for dates, names, phone, currency
 * ============================================================
 */

// ─────────────────────────────────────────────
//  DATE FORMATTERS
// ─────────────────────────────────────────────

export function formatDate(
  date: Date | string | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!date) return "N/A";

  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "Invalid Date";

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
  };

  return new Intl.DateTimeFormat("en-IN", { ...defaultOptions, ...options }).format(d);
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "N/A";

  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "Invalid Date";

  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function formatAcademicYear(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "N/A";

  const year = d.getFullYear();
  const nextYear = year + 1;
  return `${year}-${String(nextYear).slice(2)}`;
}

export function formatSemester(sem: string): string {
  return sem
    .replace("SEMESTER_", "Semester ")
    .replace("_", " ");
}

export function dateDiff(
  startDate: Date | string,
  endDate: Date | string = new Date()
): { years: number; months: number; days: number } {
  const start = typeof startDate === "string" ? new Date(startDate) : startDate;
  const end = typeof endDate === "string" ? new Date(endDate) : endDate;

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  const diffMonths = Math.floor(diffDays / 30.44);
  const diffYears = Math.floor(diffDays / 365.25);

  return { years: diffYears, months: diffMonths, days: diffDays };
}

export function getTimeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((new Date().getTime() - d.getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(seconds / 3600);
  const days = Math.floor(seconds / 86400);

  if (seconds < 60) return "just now";
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
  return formatDate(d);
}

// ─────────────────────────────────────────────
//  CURRENCY FORMATTER
// ─────────────────────────────────────────────

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCompactNumber(number: number): string {
  if (number >= 10000000) return `${(number / 10000000).toFixed(1)}Cr`;
  if (number >= 100000) return `${(number / 100000).toFixed(1)}L`;
  if (number >= 1000) return `${(number / 1000).toFixed(1)}K`;
  return number.toString();
}

// ─────────────────────────────────────────────
//  PERSONAL DATA FORMATTERS
// ─────────────────────────────────────────────

export function formatFullName(first: string, last: string): string {
  return `${first} ${last}`.trim();
}

export function getInitials(first: string, last: string): string {
  const initials = [];
  if (first) initials.push(first.charAt(0));
  if (last) initials.push(last.charAt(0));
  return initials.join("").toUpperCase().slice(0, 2);
}

export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "N/A";
  // Remove everything except digits
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
}

// ─────────────────────────────────────────────
//  ACADEMIC FORMATTERS
// ─────────────────────────────────────────────

export function formatRollNumber(roll: string): string {
  return roll.toUpperCase();
}

export function formatCourseCode(code: string): string {
  return code.toUpperCase();
}

export function formatCredits(credits: number): string {
  return `${credits} Credit${credits !== 1 ? "s" : ""}`;
}

export function formatGPA(gpa: number | undefined | null): string {
  if (gpa === undefined || gpa === null) return "N/A";
  return gpa.toFixed(2);
}

export function formatAttendanceRate(rate: number): string {
  return `${rate.toFixed(1)}%`;
}

// ─────────────────────────────────────────────
//  STATUS BADGES & HELPERS
// ─────────────────────────────────────────────

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    ACTIVE: "text-emerald-600 bg-emerald-50",
    PAID: "text-emerald-600 bg-emerald-50",
    PRESENT: "text-emerald-600 bg-emerald-50",
    PUBLISHED: "text-emerald-600 bg-emerald-50",
    PASS: "text-emerald-600 bg-emerald-50",

    PENDING: "text-amber-600 bg-amber-50",
    LATE: "text-amber-600 bg-amber-50",
    WARNING: "text-amber-600 bg-amber-50",
    DRAFT: "text-gray-600 bg-gray-50",

    INACTIVE: "text-red-600 bg-red-50",
    ABSENT: "text-red-600 bg-red-50",
    OVERDUE: "text-red-600 bg-red-50",
    FAIL: "text-red-600 bg-red-50",
    DROPPED: "text-red-600 bg-red-50",
    SUSPENDED: "text-red-600 bg-red-50",

    EXCUSED: "text-blue-600 bg-blue-50",
    GRADUATED: "text-blue-600 bg-blue-50",
  };
  return colors[status.toUpperCase()] || "text-gray-600 bg-gray-50";
}

export function formatStatus(status: string): string {
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
