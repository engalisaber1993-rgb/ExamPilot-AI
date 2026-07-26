import { getBcp47Locale } from "./locale-config";

export function formatDate(
  date: Date | string | number,
  locale: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const value = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(getBcp47Locale(locale), {
    dateStyle: "medium",
    ...options,
  }).format(value);
}

export function formatDateTime(
  date: Date | string | number,
  locale: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const value = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(getBcp47Locale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
    ...options,
  }).format(value);
}

export function formatNumber(
  value: number,
  locale: string,
  options?: Intl.NumberFormatOptions
): string {
  return new Intl.NumberFormat(getBcp47Locale(locale), options).format(value);
}

export function formatCurrency(
  amount: number,
  locale: string,
  currency = "USD"
): string {
  return new Intl.NumberFormat(getBcp47Locale(locale), {
    style: "currency",
    currency,
  }).format(amount);
}

export function formatRelativeTime(
  date: Date | string | number,
  locale: string,
  baseDate: Date = new Date()
): string {
  const target = date instanceof Date ? date : new Date(date);
  const diffMs = target.getTime() - baseDate.getTime();
  const diffSec = Math.round(diffMs / 1000);
  const absSec = Math.abs(diffSec);

  const rtf = new Intl.RelativeTimeFormat(getBcp47Locale(locale), { numeric: "auto" });

  if (absSec < 60) return rtf.format(diffSec, "second");
  const diffMin = Math.round(diffSec / 60);
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  const diffHour = Math.round(diffMin / 60);
  if (Math.abs(diffHour) < 24) return rtf.format(diffHour, "hour");
  const diffDay = Math.round(diffHour / 24);
  if (Math.abs(diffDay) < 30) return rtf.format(diffDay, "day");
  const diffMonth = Math.round(diffDay / 30);
  if (Math.abs(diffMonth) < 12) return rtf.format(diffMonth, "month");
  const diffYear = Math.round(diffMonth / 12);
  return rtf.format(diffYear, "year");
}
