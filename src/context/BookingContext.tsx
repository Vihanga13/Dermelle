"use client";

import React, { createContext, useContext, useState, useCallback } from "react";

interface BookingContextValue {
  isOpen: boolean;
  preselectedTreatmentId: string | null;
  openBooking: (treatmentId?: string) => void;
  closeBooking: () => void;
}

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [preselectedTreatmentId, setPreselectedTreatmentId] = useState<string | null>(
    null
  );

  const openBooking = useCallback((treatmentId?: string) => {
    setPreselectedTreatmentId(treatmentId ?? null);
    setIsOpen(true);
  }, []);

  const closeBooking = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <BookingContext.Provider
      value={{
        isOpen,
        preselectedTreatmentId,
        openBooking,
        closeBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error("useBooking must be used within a BookingProvider");
  }
  return ctx;
}
