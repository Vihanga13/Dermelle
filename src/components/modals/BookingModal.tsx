"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, ArrowLeft, Calendar, Clock } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { treatments } from "@/data/treatments";
import { specialists } from "@/data/specialists";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

const AVAILABLE_DATES = [
  "Mon, Dec 7",
  "Tue, Dec 8",
  "Wed, Dec 9",
  "Thu, Dec 10",
  "Fri, Dec 11",
];

const TIME_SLOTS = [
  { time: "09:30 AM", booked: false },
  { time: "11:00 AM", booked: true },
  { time: "01:30 PM", booked: false },
  { time: "03:00 PM", booked: false },
  { time: "04:30 PM", booked: true },
  { time: "05:30 PM", booked: false },
];

export function BookingModal() {
  const { isOpen, preselectedTreatmentId, closeBooking } = useBooking();

  const [step, setStep] = useState(1);
  const [manualTreatmentId, setManualTreatmentId] = useState<string | null>(null);
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<string>(
    "first-available"
  );
  const [selectedDate, setSelectedDate] = useState<string>(AVAILABLE_DATES[0]);
  const [selectedTime, setSelectedTime] = useState<string>("09:30 AM");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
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

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setBookingRef(`CON-${Math.floor(100000 + Math.random() * 900000)}`);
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
                        {selectedDate}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                        {selectedTime}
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
                          {AVAILABLE_DATES.map((date) => {
                            const active = date === selectedDate;
                            return (
                              <button
                                key={date}
                                type="button"
                                onClick={() => setSelectedDate(date)}
                                className={`px-4 py-2.5 text-xs border transition-colors cursor-pointer ${
                                  active
                                    ? "bg-deep-brown text-cream border-deep-brown"
                                    : "bg-cream text-charcoal border-border-warm hover:border-taupe"
                                }`}
                              >
                                {date}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-3">
                          Select Time
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {TIME_SLOTS.map(({ time, booked }) => {
                            const active = time === selectedTime;
                            return (
                              <button
                                key={time}
                                type="button"
                                disabled={booked}
                                onClick={() => setSelectedTime(time)}
                                className={`py-3 text-xs border transition-colors ${
                                  booked
                                    ? "bg-beige/50 text-muted-ink/40 border-border-warm cursor-not-allowed line-through"
                                    : active
                                      ? "bg-deep-brown text-cream border-deep-brown cursor-pointer"
                                      : "bg-cream text-charcoal border-border-warm hover:border-taupe cursor-pointer"
                                }`}
                              >
                                {time}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Client Details */}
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
                          {selectedSpecialist} · {selectedDate} at {selectedTime}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                            Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="Sophia Laurent"
                            className="w-full border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                            Phone
                          </label>
                          <input
                            type="tel"
                            required
                            value={clientPhone}
                            onChange={(e) => setClientPhone(e.target.value)}
                            placeholder="+1 (212) 555-0148"
                            className="w-full border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-1.5">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          placeholder="sophia@example.com"
                          className="w-full border border-border-warm bg-cream px-3.5 py-2.5 text-sm text-charcoal focus:border-taupe focus:outline-none"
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
                    onClick={() => setStep((s) => s + 1)}
                    className="bg-deep-brown px-7 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="booking-details-form"
                    className="bg-deep-brown px-7 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer"
                  >
                    Confirm Reservation
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
