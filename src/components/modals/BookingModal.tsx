"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, ArrowLeft, Calendar, Clock } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { treatments } from "@/data/treatments";
import { specialists } from "@/data/specialists";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";
import {
  clearBookingDraft,
  loadBookingDraft,
  saveBookingDraft,
} from "@/lib/booking-draft";

interface SlotOption {
  time: string;
  label: string;
  available: boolean;
}

function getUpcomingDates(days = 7): { value: string; label: string }[] {
  const result: { value: string; label: string }[] = [];
  const base = new Date();
  for (let i = 0; i < days; i++) {
    const d = new Date(base.getTime() + i * 24 * 60 * 60 * 1000);
    const value = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Colombo",
    }).format(d);
    const label = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Colombo",
      weekday: "short",
      month: "short",
      day: "numeric",
    }).format(d);
    result.push({ value, label });
  }
  return result;
}

export function BookingModal() {
  const router = useRouter();
  const { isOpen, preselectedTreatmentId, openBooking, closeBooking } =
    useBooking();
  const availableDates = useMemo(() => getUpcomingDates(7), []);

  const [authChecked, setAuthChecked] = useState(false);
  const [authCustomer, setAuthCustomer] = useState<{
    sub: string;
    name: string;
    email: string;
    role: string;
  } | null>(null);

  const [step, setStep] = useState(1);
  const [manualTreatmentId, setManualTreatmentId] = useState<string | null>(null);
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<string>(
    "first-available"
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    availableDates[0]?.value ?? ""
  );
  const [slots, setSlots] = useState<SlotOption[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const selectedTreatmentId =
    manualTreatmentId ?? preselectedTreatmentId ?? treatments[0].id;

  const handleClose = () => {
    closeBooking();
    setTimeout(() => {
      setStep(1);
      setManualTreatmentId(null);
      setBookingRef(null);
    }, 300);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) handleClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const selectedTreatment =
    treatments.find((t) => t.id === selectedTreatmentId) ?? treatments[0];
  const selectedSpecialist =
    specialists.find((s) => s.id === selectedSpecialistId)?.name ??
    "First Available Specialist";
  const selectedDateLabel =
    availableDates.find((d) => d.value === selectedDate)?.label ?? selectedDate;
  const selectedTimeLabel =
    slots.find((s) => s.time === selectedTime)?.label ?? selectedTime;

  useEffect(() => {
    if (!isOpen || !selectedDate) return;
    let cancelled = false;
    setSlotsLoading(true);
    setSlotsError(null);

    fetch(
      `/api/bookings/slots?date=${encodeURIComponent(selectedDate)}&treatmentId=${encodeURIComponent(selectedTreatmentId)}`
    )
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load slots");
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        const nextSlots: SlotOption[] = data.slots ?? [];
        setSlots(nextSlots);
        setSelectedTime((prev) => {
          const stillAvailable = nextSlots.some(
            (s) => s.time === prev && s.available
          );
          if (stillAvailable) return prev;
          return nextSlots.find((s) => s.available)?.time ?? "";
        });
      })
      .catch((err) => {
        if (cancelled) return;
        setSlotsError(
          err instanceof Error ? err.message : "Could not load available times."
        );
        setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedDate, selectedTreatmentId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("resumeBooking") === "1") {
      const draft = loadBookingDraft();
      if (draft) {
        setManualTreatmentId(draft.treatmentId);
        setSelectedSpecialistId(draft.specialistId);
        setSelectedDate(draft.date);
        setSelectedTime(draft.time);
        setNotes(draft.notes);
        setStep(4);
        openBooking(draft.treatmentId);
      }
      params.delete("resumeBooking");
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}`;
      window.history.replaceState({}, "", nextUrl);
    }
  }, [openBooking]);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setAuthChecked(false);
    fetch("/api/auth/logout")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then(async (data) => {
        if (!active) return;
        const user = data?.user ?? null;
        if (user && user.role === "CUSTOMER") {
          setAuthCustomer(user);
          setClientName(user.name || "");
          setClientEmail(user.email || "");
          const profRes = await fetch("/api/account/profile");
          if (active && profRes.ok) {
            const profData = await profRes.json();
            if (profData?.profile) {
              setClientName(profData.profile.fullName || user.name || "");
              setClientEmail(profData.profile.email || user.email || "");
              setClientPhone(profData.profile.phone || "");
            }
          }
        } else {
          setAuthCustomer(null);
        }
      })
      .catch(() => {
        if (active) setAuthCustomer(null);
      })
      .finally(() => {
        if (active) setAuthChecked(true);
      });
    return () => {
      active = false;
    };
  }, [isOpen]);

  const redirectToAuthForBooking = (target: "/login" | "/register") => {
    saveBookingDraft({
      treatmentId: selectedTreatmentId,
      specialistId: selectedSpecialistId,
      date: selectedDate,
      time: selectedTime,
      notes,
      returnPath:
        typeof window !== "undefined" ? window.location.pathname : "/",
    });
    closeBooking();
    router.push(`${target}?from=booking`);
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authCustomer) {
      redirectToAuthForBooking("/login");
      return;
    }
    if (!selectedDate || !selectedTime) {
      setBookingError("Please select an available date and time.");
      return;
    }

    setSubmitting(true);
    setBookingError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          treatmentId: selectedTreatmentId,
          date: selectedDate,
          time: selectedTime,
          specialistName: selectedSpecialist,
          notes,
        }),
      });
      if (res.status === 401) {
        redirectToAuthForBooking("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || "Unable to complete booking.");
        return;
      }
      clearBookingDraft();
      const refId: string = data.appointment?.id ?? "";
      setBookingRef(`DRM-${refId.slice(-6).toUpperCase()}`);
    } catch {
      setBookingError("Network error while submitting your booking.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Book Clinical Consultation"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            onClick={handleClose}
            className="fixed inset-0 bg-charcoal/40 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.4, ease: LUXURY_EASE }}
            className="relative z-10 w-full max-w-2xl bg-white border border-border-warm shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border-warm px-6 py-5">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  DERMELLE CONCIERGE
                </p>
                <h2 className="font-serif text-2xl font-normal text-charcoal">
                  {bookingRef ? "Appointment Confirmed" : "Reserve Your Protocol"}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close booking modal"
                className="p-1.5 text-muted-ink hover:text-charcoal cursor-pointer"
              >
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            {/* 4-Step Progress Bar */}
            {!bookingRef && (
              <div className="px-6 pt-4 pb-2 bg-cream border-b border-border-warm">
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((s) => (
                    <div key={s} className="space-y-1.5">
                      <div
                        className={`h-1 w-full transition-colors duration-300 ${
                          s <= step ? "bg-taupe" : "bg-border-warm"
                        }`}
                      />
                      <p className="text-[10px] uppercase tracking-[0.12em] text-muted-ink">
                        {s === 1 && "1. Protocol"}
                        {s === 2 && "2. Specialist"}
                        {s === 3 && "3. Date & Time"}
                        {s === 4 && "4. Details"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {bookingRef ? (
                <div className="py-8 text-center">
                  <CheckCircle2
                    className="mx-auto h-10 w-10 text-taupe mb-4"
                    strokeWidth={1.25}
                  />
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    Reference {bookingRef}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl text-charcoal">
                    We Look Forward to Welcoming You
                  </h3>
                  <div className="mt-6 mx-auto max-w-md bg-cream border border-border-warm p-5 text-left space-y-2 text-sm">
                    <p className="text-charcoal font-medium">
                      {selectedTreatment.title}
                    </p>
                    <p className="text-muted-ink">{selectedSpecialist}</p>
                    <p className="text-muted-ink flex items-center gap-4 pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                        {selectedDateLabel}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                        {selectedTimeLabel}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-8 bg-deep-brown px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <>
                  {/* Step 1: Select Protocol */}
                  {step === 1 && (
                    <div className="space-y-3">
                      {treatments.map((t) => {
                        const active = t.id === selectedTreatmentId;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setManualTreatmentId(t.id)}
                            className={`w-full text-left p-4 border transition-colors duration-200 cursor-pointer ${
                              active
                                ? "border-taupe bg-cream"
                                : "border-border-warm bg-white hover:border-taupe/60"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-serif text-lg text-charcoal">
                                {t.title}
                              </span>
                              <span className="text-xs font-medium text-charcoal">
                                {t.priceLabel}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-muted-ink">
                              {t.category} · {t.duration}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Step 2: Choose Specialist */}
                  {step === 2 && (
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={() => setSelectedSpecialistId("first-available")}
                        className={`w-full text-left p-4 border transition-colors duration-200 cursor-pointer ${
                          selectedSpecialistId === "first-available"
                            ? "border-taupe bg-cream"
                            : "border-border-warm bg-white hover:border-taupe/60"
                        }`}
                      >
                        <p className="font-serif text-lg text-charcoal">
                          First Available Specialist
                        </p>
                        <p className="mt-1 text-xs text-muted-ink">
                          Earliest clinical opening with our board-certified team
                        </p>
                      </button>

                      {specialists.map((s) => {
                        const active = s.id === selectedSpecialistId;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSelectedSpecialistId(s.id)}
                            className={`w-full text-left p-4 border transition-colors duration-200 cursor-pointer ${
                              active
                                ? "border-taupe bg-cream"
                                : "border-border-warm bg-white hover:border-taupe/60"
                            }`}
                          >
                            <p className="font-serif text-lg text-charcoal">
                              {s.name}
                            </p>
                            <p className="mt-1 text-xs text-muted-ink">
                              {s.role} · {s.specialty}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Step 3: Date & Time */}
                  {step === 3 && (
                    <div className="space-y-6">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-3">
                          Select Date
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {availableDates.map((date) => {
                            const active = date.value === selectedDate;
                            return (
                              <button
                                key={date.value}
                                type="button"
                                onClick={() => setSelectedDate(date.value)}
                                className={`px-4 py-2.5 text-xs border transition-colors cursor-pointer ${
                                  active
                                    ? "bg-deep-brown text-cream border-deep-brown"
                                    : "bg-cream text-charcoal border-border-warm hover:border-taupe"
                                }`}
                              >
                                {date.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-3">
                          Select Time
                        </p>
                        {slotsLoading ? (
                          <p className="text-xs text-muted-ink py-4">
                            Checking available appointment times...
                          </p>
                        ) : slotsError ? (
                          <p className="text-xs text-red-700 py-2">
                            {slotsError}
                          </p>
                        ) : slots.length === 0 ? (
                          <p className="text-xs text-muted-ink py-4">
                            No appointment slots available for this date.
                          </p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {slots.map(({ time, label, available }) => {
                              const active = time === selectedTime;
                              return (
                                <button
                                  key={time}
                                  type="button"
                                  disabled={!available}
                                  onClick={() => setSelectedTime(time)}
                                  className={`py-3 text-xs border transition-colors ${
                                    !available
                                      ? "bg-beige/50 text-muted-ink/40 border-border-warm cursor-not-allowed line-through"
                                      : active
                                        ? "bg-deep-brown text-cream border-deep-brown cursor-pointer"
                                        : "bg-cream text-charcoal border-border-warm hover:border-taupe cursor-pointer"
                                  }`}
                                >
                                  {label}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Step 4: Review & Patient Sign-In / Submit */}
                  {step === 4 && (
                    <form
                      id="booking-details-form"
                      onSubmit={handleConfirm}
                      className="space-y-4"
                    >
                      <div className="bg-cream border border-border-warm p-4 text-xs space-y-1">
                        <p className="font-medium text-charcoal">
                          {selectedTreatment.title} ({selectedTreatment.priceLabel})
                        </p>
                        <p className="text-muted-ink">
                          {selectedSpecialist} · {selectedDateLabel} at {selectedTimeLabel}
                        </p>
                      </div>
                      {bookingError && (
                        <div className="border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                          {bookingError}
                        </div>
                      )}

                      {!authChecked ? (
                        <p className="text-xs text-muted-ink py-4">
                          Checking patient session...
                        </p>
                      ) : !authCustomer ? (
                        <div className="space-y-4 border border-border-warm bg-cream/60 p-5">
                          <div>
                            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                              Patient Account Required
                            </p>
                            <p className="mt-1 text-xs text-muted-ink leading-relaxed">
                              Please sign in or create a patient account to submit
                              your reservation. Your selected treatment, date, and
                              time will be preserved.
                            </p>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                              Skin or Hair Concern Notes (Optional)
                            </label>
                            <textarea
                              rows={2}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Share any sensitivities, upcoming events, or specific goals..."
                              className="w-full border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-wrap gap-3 pt-1">
                            <button
                              type="button"
                              onClick={() => redirectToAuthForBooking("/login")}
                              className="cursor-pointer bg-deep-brown px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors"
                            >
                              Sign In to Book
                            </button>
                            <button
                              type="button"
                              onClick={() => redirectToAuthForBooking("/register")}
                              className="cursor-pointer border border-deep-brown px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-deep-brown hover:bg-beige transition-colors"
                            >
                              Create Patient Account
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                                Patient Name
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={clientName}
                                className="w-full border border-border-warm bg-beige/40 px-3.5 py-2.5 text-sm text-charcoal focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                                Phone
                              </label>
                              <input
                                type="tel"
                                readOnly
                                value={clientPhone || "Saved in profile"}
                                className="w-full border border-border-warm bg-beige/40 px-3.5 py-2.5 text-sm text-charcoal focus:outline-none"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                              Email Address
                            </label>
                            <input
                              type="email"
                              readOnly
                              value={clientEmail}
                              className="w-full border border-border-warm bg-beige/40 px-3.5 py-2.5 text-sm text-charcoal focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                              Skin or Hair Concern Notes (Optional)
                            </label>
                            <textarea
                              rows={2}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Share any sensitivities, upcoming events, or specific goals..."
                              className="w-full border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
                            />
                          </div>
                        </>
                      )}
                    </form>
                  )}
                </>
              )}
            </div>

            {/* Footer Controls */}
            {!bookingRef && (
              <div className="flex items-center justify-between border-t border-border-warm bg-cream px-6 py-4">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink hover:text-charcoal cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.25} />
                    Back
                  </button>
                ) : (
                  <span />
                )}

                {step < 4 ? (
                  <button
                    type="button"
                    disabled={step === 3 && (!selectedTime || slotsLoading)}
                    onClick={() => setStep((s) => s + 1)}
                    className="bg-deep-brown px-7 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Continue
                  </button>
                ) : authCustomer ? (
                  <button
                    type="submit"
                    form="booking-details-form"
                    disabled={submitting}
                    className="bg-deep-brown px-7 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? "Confirming..." : "Confirm Reservation"}
                  </button>
                ) : (
                  <Link
                    href="/account"
                    className="hidden"
                  />
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
