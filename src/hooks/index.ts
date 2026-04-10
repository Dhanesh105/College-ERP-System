/**
 * ============================================================
 *  CUSTOM REACT HOOKS
 * ============================================================
 *  useDebounce          — Debounce search input values
 *  useMediaQuery         — Responsive breakpoint detection
 *  useRoleBasedRedirect  — Redirect based on user role
 *  useAttendanceCalculator — Rolling attendance stats
 *  useGradingScale       — Dynamic grading scale management
 * ============================================================
 */

import { useState, useEffect, useMemo, useCallback } from "react";
import { AttendanceStatus } from "@prisma/client";

// ---------- useDebounce ----------

/**
 * Debounce an input value to avoid excessive API calls during typing.
 * Usage: const debouncedSearch = useDebounce(searchTerm, 500);
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// ---------- useMediaQuery ----------

/**
 * Detect screen size for responsive component logic.
 * Usage: const isMobile = useMediaQuery("(max-width: 768px)");
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);

    // Initial check
    setMatches(mediaQuery.matches);

    // Change handler
    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    } else {
      // Legacy support
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, [query]);

  return matches;
}

// ---------- useRoleBasedRedirect ----------

/**
 * Utility hook for role-based navigation.
 * Returns the default dashboard URL for a given role.
 */
export function useRoleBasedRedirect(role: string): string {
  return useMemo(() => {
    switch (role.toUpperCase()) {
      case "SUPER_ADMIN":
      case "ADMIN":
        return "/admin/analytics";
      case "TEACHER":
        return "/teacher/attendance";
      case "STUDENT":
        return "/student/profile";
      default:
        return "/login";
    }
  }, [role]);
}

// ---------- useAttendanceCalculator ----------

interface AttendanceEntry {
  status: AttendanceStatus | string;
  date: Date;
}

/**
 * Calculates real-time attendance statistics from a local array.
 * Perfect for optimistic UI updates before server response.
 */
export function useAttendanceCalculator(records: AttendanceEntry[]) {
  const stats = useMemo(() => {
    const total = records.length;
    if (total === 0) {
      return { total: 0, present: 0, absent: 0, late: 0, excused: 0, rate: 0 };
    }

    const present = records.filter((r) => r.status === "PRESENT").length;
    const absent = records.filter((r) => r.status === "ABSENT").length;
    const late = records.filter((r) => r.status === "LATE").length;
    const excused = records.filter((r) => r.status === "EXCUSED").length;

    // Rate = (Present + Excused) / Total (Late counts as half-present)
    const effectivePresent = present + excused + late * 0.5;
    const rate = (effectivePresent / total) * 100;

    return { total, present, absent, late, excused, rate: Math.round(rate * 10) / 10 };
  }, [records]);

  return {
    ...stats,
    isLow: stats.rate < 75,
    trend: stats.rate >= 75 ? "healthy" : stats.rate >= 60 ? "warning" : "critical",
  };
}

// ---------- useGradingScale ----------

/**
 * Manages a configurable grading scale for GPA calculations.
 * Supports dynamic scale switching (10-point, 4-point, custom).
 */
export function useGradingScale(scale: "ten" | "four" | "custom" = "ten") {
  const SCALE_10_POINT = [
    { min: 90, max: 100, grade: "O", points: 10 },
    { min: 80, max: 90, grade: "A+", points: 9 },
    { min: 70, max: 80, grade: "A", points: 8 },
    { min: 60, max: 70, grade: "B+", points: 7 },
    { min: 50, max: 60, grade: "B", points: 6 },
    { min: 40, max: 50, grade: "C", points: 5 },
    { min: 0, max: 40, grade: "F", points: 0 },
  ];

  const SCALE_4_POINT = [
    { min: 93, max: 100, grade: "A", points: 4.0 },
    { min: 85, max: 93, grade: "B+", points: 3.5 },
    { min: 75, max: 85, grade: "B", points: 3.0 },
    { min: 65, max: 75, grade: "C+", points: 2.5 },
    { min: 50, max: 65, grade: "C", points: 2.0 },
    { min: 40, max: 50, grade: "D", points: 1.0 },
    { min: 0, max: 40, grade: "F", points: 0 },
  ];

  const [customScale, setCustomScale] = useState(SCALE_10_POINT);

  const activeScale = useMemo(() => {
    if (scale === "custom") return customScale;
    return scale === "four" ? SCALE_4_POINT : SCALE_10_POINT;
  }, [scale, customScale]);

  /**
   * Get grade details for a numeric mark
   */
  const getGrade = useCallback(
    (marks: number) => {
      for (const entry of activeScale) {
        if (marks >= entry.min && marks < entry.max) {
          return entry;
        }
      }
      return activeScale[activeScale.length - 1]; // Fallback to lowest
    },
    [activeScale]
  );

  return {
    scale: activeScale,
    getGrade,
    setCustomScale,
    maxPoints: scale === "four" ? 4.0 : 10,
  };
}

// ---------- useLocalStorage ----------

/**
 * Persist state to localStorage with automatic JSON serialization.
 * Perfect for user preferences like sidebar collapse state.
 */
export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const valueToStore = value instanceof Function ? value(prev) : value;
        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
        return valueToStore;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}

// ---------- usePagination ----------

/**
 * Client-side pagination for tables and lists.
 */
export function usePagination<T>(items: T[], pageSize: number = 10) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  // Reset to page 1 when items change
  useEffect(() => {
    setCurrentPage(1);
  }, [items.length]);

  return {
    items: paginatedItems,
    currentPage,
    totalPages,
    setPage: setCurrentPage,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
    nextPage: () => setCurrentPage((p) => Math.min(p + 1, totalPages)),
    previousPage: () => setCurrentPage((p) => Math.max(p - 1, 1)),
  };
}
