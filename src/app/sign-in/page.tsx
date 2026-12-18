import React from "react";
import Link from "next/link";
import { ArrowRight, Stethoscope, User } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function SignInPortalPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />

      <main className="flex-1 flex items-center justify-center px-6 py-16 lg:py-24">
        <div className="w-full max-w-3xl space-y-10">
          <div className="text-center space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-taupe-dark">
              DERMELLE Clinic Portals
            </p>
            <h1 className="font-serif text-4xl font-light text-charcoal sm:text-5xl">
              Sign In
            </h1>
            <p className="mx-auto max-w-md text-sm text-muted-ink leading-relaxed">
              Select your portal below to access your personal patient account
              or your clinical doctor schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Patient Sign In */}
            <div className="group flex flex-col justify-between rounded-3xl border border-border-warm bg-white p-8 transition-colors duration-300 hover:border-taupe">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border-warm bg-beige text-deep-brown">
                  <User className="h-5 w-5" strokeWidth={1.35} />
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                    For Clinic Guests &amp; Patients
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-charcoal">
                    Patient Sign In
                  </h2>
                </div>
                <p className="text-sm text-muted-ink leading-relaxed">
                  Book consultations, manage upcoming visits, view your
                  treatment history, and print clinical invoices.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                <Link
                  href="/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-deep-brown px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark"
                >
                  Continue as Patient
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
                <p className="text-center text-xs text-muted-ink">
                  New to DERMELLE?{" "}
                  <Link
                    href="/register"
                    className="font-medium text-deep-brown underline underline-offset-4 hover:text-taupe-dark"
                  >
                    Create patient account
                  </Link>
                </p>
              </div>
            </div>

            {/* Doctor Sign In */}
            <div className="group flex flex-col justify-between rounded-3xl border border-border-warm bg-white p-8 transition-colors duration-300 hover:border-taupe">
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border-warm bg-beige text-deep-brown">
                  <Stethoscope className="h-5 w-5" strokeWidth={1.35} />
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                    For Medical Practitioners
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-charcoal">
                    Doctor Sign In
                  </h2>
                </div>
                <p className="text-sm text-muted-ink leading-relaxed">
                  View your assigned daily appointments, access authorized
                  patient records, and record completed treatments.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                <Link
                  href="/doctor/login"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-deep-brown bg-cream px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-deep-brown transition-colors duration-300 hover:bg-deep-brown hover:text-cream"
                >
                  Continue as Doctor
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Link>
                <p className="text-center text-xs text-muted-ink">
                  Authorized DERMELLE clinicians only
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
