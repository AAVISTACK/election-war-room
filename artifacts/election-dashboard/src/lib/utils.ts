import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number | null | undefined): string {
  if (num === null || num === undefined) return "0";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(num);
}

export function formatPercent(num: number | null | undefined): string {
  if (num === null || num === undefined) return "0%";
  return `${num.toFixed(1)}%`;
}
