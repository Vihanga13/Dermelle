import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

const COLOMBO_OFFSET = "+05:30";
const OPEN_MINUTES = 9 * 60; // 09:00
const CLOSE_MINUTES = 19 * 60; // 19:00
const SLOT_STEP_MINUTES = 30;

export interface TimeSlotOption {
  time: string; // "09:00"
  label: string; // "09:00 AM"
  available: boolean;
}

export function formatTimeLabel(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function parseColomboSlot(
  dateStr: string,
  timeStr: string,
  durationMinutes: number
): { startAt: Date; endAt: Date } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return null;

  const startAt = new Date(`${dateStr}T${timeStr}:00${COLOMBO_OFFSET}`);
  if (Number.isNaN(startAt.getTime())) return null;

  const endAt = new Date(startAt.getTime() + durationMinutes * 60_000);
  return { startAt, endAt };
}

export async function assertNoOverlappingAppointment(
  tx: Prisma.TransactionClient,
  startAt: Date,
  endAt: Date,
  excludeId?: string
): Promise<void> {
  const conflict = await tx.appointment.findFirst({
    where: {
      id: excludeId ? { not: excludeId } : undefined,
      status: { in: ["PENDING", "CONFIRMED"] },
      startAt: { lt: endAt },
      endAt: { gt: startAt },
    },
    select: { id: true, startAt: true, endAt: true },
  });

  if (conflict) {
    throw new Error("SLOT_CONFLICT");
  }
}

export async function getAvailableSlots(
  dateStr: string,
  durationMinutes: number,
  excludeAppointmentId?: string
): Promise<TimeSlotOption[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return [];

  const dayStart = new Date(`${dateStr}T00:00:00${COLOMBO_OFFSET}`);
  const dayEnd = new Date(`${dateStr}T23:59:59${COLOMBO_OFFSET}`);

  const existing = await prisma.appointment.findMany({
    where: {
      id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
      status: { in: ["PENDING", "CONFIRMED"] },
      startAt: { lt: dayEnd },
      endAt: { gt: dayStart },
    },
    select: { startAt: true, endAt: true },
  });

  const slots: TimeSlotOption[] = [];
  const safeDuration = Math.max(15, durationMinutes);

  for (
    let mins = OPEN_MINUTES;
    mins + safeDuration <= CLOSE_MINUTES;
    mins += SLOT_STEP_MINUTES
  ) {
    const hh = String(Math.floor(mins / 60)).padStart(2, "0");
    const mm = String(mins % 60).padStart(2, "0");
    const time = `${hh}:${mm}`;
    const parsed = parseColomboSlot(dateStr, time, safeDuration);
    if (!parsed) continue;

    const overlaps = existing.some(
      (b) => b.startAt < parsed.endAt && b.endAt > parsed.startAt
    );

    slots.push({
      time,
      label: formatTimeLabel(time),
      available: !overlaps,
    });
  }

  return slots;
}
