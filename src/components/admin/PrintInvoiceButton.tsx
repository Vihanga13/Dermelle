"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintInvoiceButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-deep-brown px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.13em] text-cream transition-colors hover:bg-taupe-dark print:hidden"
    >
      <Printer className="h-3.5 w-3.5" strokeWidth={1.5} />
      Print / Save PDF
    </button>
  );
}
