/**
 * Format a number as currency.
 */
export function formatCurrency(
  amount: number,
  currency: string = "VND"
): string {
  const formatters: Record<string, Intl.NumberFormat> = {
    VND: new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }),
    USD: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }),
    THB: new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" }),
    EUR: new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }),
  };

  const formatter = formatters[currency];
  if (formatter) return formatter.format(amount);

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Calculate percentage of budget used.
 */
export function budgetPercentage(spent: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.round((spent / limit) * 100);
}

/**
 * Get color class based on budget percentage.
 */
export function budgetColor(percentage: number): string {
  if (percentage < 50) return "text-green-400";
  if (percentage < 80) return "text-yellow-400";
  if (percentage < 100) return "text-orange-400";
  return "text-red-400";
}

/**
 * Get progress bar color based on budget percentage.
 */
export function budgetBarColor(percentage: number): string {
  if (percentage < 50) return "bg-green-400";
  if (percentage < 80) return "bg-yellow-400";
  if (percentage < 100) return "bg-orange-400";
  return "bg-red-500";
}

/**
 * Format compact number (e.g. 1.2M, 850K).
 */
export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(0)}K`;
  return num.toString();
}
