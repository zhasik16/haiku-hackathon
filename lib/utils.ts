import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatPrice(amount: number, symbol = "₸"): string {
  return amount.toLocaleString("ru-KZ") + " " + symbol;
}

export function formatDeadline(isoDate: string): string {
  const diff = new Date(isoDate).getTime() - Date.now();
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days > 0) return `${days} д ${hours} ч`;
  if (hours > 0) return `${hours} ч`;
  return "Скоро закроется";
}

export function progressColor(pct: number): string {
  if (pct >= 90) return "bg-amber-400";
  if (pct >= 60) return "bg-violet-500";
  return "bg-violet-400";
}
