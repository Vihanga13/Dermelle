import type { PaymentMethod, PaymentStatus } from "@/generated/prisma/client";

export const PAYMENT_METHOD_OPTIONS: Array<{
  value: PaymentMethod;
  label: string;
}> = [
  { value: "CASH", label: "Cash" },
  { value: "CARD", label: "Card" },
  { value: "BANK_TRANSFER", label: "Bank Transfer" },
  { value: "OTHER", label: "Other" },
];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: "Cash",
  BANK_TRANSFER: "Bank Transfer",
  CARD: "Card",
  OTHER: "Other",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  UNPAID: "Unpaid",
  PARTIALLY_PAID: "Partially Paid",
  PAID: "Paid",
};

export function generateReceiptNumber(): string {
  const datePart = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
  })
    .format(new Date())
    .replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RCP-${datePart}-${rand}`;
}

export function formatInvoiceNumber(sessionId: string): string {
  return `INV-${sessionId.slice(-8).toUpperCase()}`;
}

export function computePaymentStatus(
  totalFee: number,
  paidTotal: number
): PaymentStatus {
  const fee = Math.round(totalFee * 100) / 100;
  const paid = Math.round(paidTotal * 100) / 100;
  if (fee <= 0 || paid >= fee) return "PAID";
  if (paid > 0) return "PARTIALLY_PAID";
  return "UNPAID";
}

export function getColomboTodayStr(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Colombo",
  }).format(new Date());
}

export function getColomboDayBounds(dateStr: string): {
  start: Date;
  end: Date;
} {
  const safe = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? dateStr
    : getColomboTodayStr();
  const start = new Date(`${safe}T00:00:00+05:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

export function getColomboMonthBounds(monthStr: string): {
  start: Date;
  end: Date;
} {
  const match = /^(\d{4})-(\d{2})$/.exec(monthStr);
  const today = getColomboTodayStr();
  const year = match ? Number(match[1]) : Number(today.slice(0, 4));
  const month = match ? Number(match[2]) : Number(today.slice(5, 7));

  const startStr = `${year}-${String(month).padStart(2, "0")}-01T00:00:00+05:30`;
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const endStr = `${nextYear}-${String(nextMonth).padStart(2, "0")}-01T00:00:00+05:30`;

  return { start: new Date(startStr), end: new Date(endStr) };
}
