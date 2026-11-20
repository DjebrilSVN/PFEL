import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatGrade(grade: number | null | undefined): string {
  if (grade === null || grade === undefined) return '—';
  return Number(grade).toFixed(2);
}

export function formatCredits(credits: number | null | undefined): string {
  if (credits === null || credits === undefined) return '0.0';
  return Number(credits).toFixed(1);
}
