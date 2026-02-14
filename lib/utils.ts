import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function calculateTrend(current: number, previous: number): number {
  if (previous === 0) return 0;
  return ((current - previous) / previous) * 100;
}

export function getRatingColor(rating: number): string {
  if (rating >= 4.5) return "text-emerald-600";
  if (rating >= 4.0) return "text-green-600";
  if (rating >= 3.0) return "text-yellow-600";
  if (rating >= 2.0) return "text-orange-600";
  return "text-red-600";
}

export function getRatingBgColor(rating: number): string {
  if (rating >= 4.5) return "bg-emerald-100 border-emerald-300";
  if (rating >= 4.0) return "bg-green-100 border-green-300";
  if (rating >= 3.0) return "bg-yellow-100 border-yellow-300";
  if (rating >= 2.0) return "bg-orange-100 border-orange-300";
  return "bg-red-100 border-red-300";
}
