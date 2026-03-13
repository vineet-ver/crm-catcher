import { formatDistanceToNow, format } from "date-fns";

export function formatTimestamp(value?: string | Date | null) {
  if (!value) {
    return "Just now";
  }

  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }

  return `${format(date, "MMM d, HH:mm")} (${formatDistanceToNow(date, { addSuffix: true })})`;
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function titleCase(value: string) {
  if (!value) {
    return "Unknown";
  }

  return value.replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());
}