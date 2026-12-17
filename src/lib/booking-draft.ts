export const BOOKING_DRAFT_KEY = "dermelle_booking_draft";

export interface BookingDraft {
  treatmentId: string;
  specialistId: string;
  date: string;
  time: string;
  notes: string;
  returnPath: string;
}

export function saveBookingDraft(draft: BookingDraft): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage errors
  }
}

export function loadBookingDraft(): BookingDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(BOOKING_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BookingDraft>;
    if (!parsed.treatmentId || !parsed.date || !parsed.time) return null;
    return {
      treatmentId: parsed.treatmentId,
      specialistId: parsed.specialistId || "first-available",
      date: parsed.date,
      time: parsed.time,
      notes: parsed.notes || "",
      returnPath:
        parsed.returnPath &&
        parsed.returnPath.startsWith("/") &&
        !parsed.returnPath.startsWith("//")
          ? parsed.returnPath
          : "/",
    };
  } catch {
    return null;
  }
}

export function clearBookingDraft(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(BOOKING_DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function getBookingResumeUrl(): string {
  const draft = loadBookingDraft();
  if (!draft) return "/account";
  const sep = draft.returnPath.includes("?") ? "&" : "?";
  return `${draft.returnPath}${sep}resumeBooking=1`;
}
