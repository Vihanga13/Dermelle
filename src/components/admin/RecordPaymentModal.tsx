"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { formatLkr } from "@/lib/admin/product-utils";
import {
  PAYMENT_METHOD_OPTIONS,
  formatInvoiceNumber,
} from "@/lib/admin/payments";
import type { PaymentMethod } from "@/generated/prisma/client";

export interface PayableSessionSummary {
  id: string;
  patientName: string;
  patientPhone: string | null;
  totalFee: number;
  paidAmount: number;
  balance: number;
  treatment: { id: string; name: string };
}

interface RecordPaymentModalProps {
  session: PayableSessionSummary | null;
  onClose: () => void;
  onSuccess: () => void;
}

function getLocalDatetimeNow(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export function RecordPaymentModal({
  session,
  onClose,
  onSuccess,
}: RecordPaymentModalProps) {
  const [amount, setAmount] = useState(
    session ? String(session.balance) : ""
  );
  const [method, setMethod] = useState<PaymentMethod>("CASH");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [paidAt, setPaidAt] = useState(getLocalDatetimeNow);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!session) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError("Enter a valid payment amount greater than 0.");
      return;
    }
    if (numericAmount > session.balance + 0.001) {
      setError("Amount cannot exceed the remaining balance.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.id,
          amount: numericAmount,
          method,
          reference,
          notes,
          paidAt: paidAt ? new Date(paidAt).toISOString() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to record payment.");
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while recording payment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-deep-brown/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-border-warm bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-border-warm bg-cream px-6 py-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
              {formatInvoiceNumber(session.id)}
            </p>
            <h3 className="font-serif text-xl text-charcoal">
              Record Payment
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment modal"
            className="cursor-pointer rounded-full p-1.5 text-muted-ink hover:bg-beige hover:text-charcoal"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="rounded-xl border border-border-warm bg-cream/70 p-4 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-muted-ink">Patient</span>
              <span className="font-medium text-charcoal">
                {session.patientName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-ink">Treatment</span>
              <span className="font-medium text-charcoal">
                {session.treatment.name}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-border-warm/60">
              <span className="text-muted-ink">Total Fee</span>
              <span className="text-charcoal">{formatLkr(session.totalFee)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-ink">Already Paid</span>
              <span className="text-emerald-700">
                {formatLkr(session.paidAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between font-medium">
              <span className="text-charcoal">Remaining Balance</span>
              <span className="text-deep-brown">
                {formatLkr(session.balance)}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                  Amount (LKR)
                </label>
                <button
                  type="button"
                  onClick={() => setAmount(String(session.balance))}
                  className="cursor-pointer text-[10px] font-medium uppercase tracking-[0.1em] text-taupe-dark hover:text-deep-brown"
                >
                  Full Balance
                </button>
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={session.balance}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-lg border border-border-warm bg-cream px-3 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                Payment Method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="w-full rounded-lg border border-border-warm bg-cream px-3 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
              >
                {PAYMENT_METHOD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                Payment Date &amp; Time
              </label>
              <input
                type="datetime-local"
                value={paidAt}
                onChange={(e) => setPaidAt(e.target.value)}
                className="w-full rounded-lg border border-border-warm bg-cream px-3 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
                Reference (Optional)
              </label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="Slip / Card approval #"
                className="w-full rounded-lg border border-border-warm bg-cream px-3 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any billing notes..."
              className="w-full rounded-lg border border-border-warm bg-cream px-3 py-2 text-sm text-charcoal focus:border-taupe focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-full border border-border-warm px-5 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-ink hover:text-charcoal"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-full bg-deep-brown px-6 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-cream hover:bg-taupe-dark disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save Payment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
