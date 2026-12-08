"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function InquiryFormSection() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Skin Consultation");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="lg:col-span-7">
      <div className="bg-beige border border-border-warm rounded-3xl p-8 sm:p-10">
        {submitted ? (
          <div className="py-12 text-center">
            <CheckCircle2
              className="mx-auto h-10 w-10 text-taupe mb-4"
              strokeWidth={1.25}
            />
            <h2 className="font-serif text-3xl text-charcoal">
              Inquiry Received
            </h2>
            <p className="mt-3 text-sm text-muted-ink max-w-md mx-auto">
              Thank you, {name}. Our clinical concierge will reach out to{" "}
              <span className="text-charcoal">{email}</span> shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sophia Laurent"
                  className="w-full border border-border-warm bg-cream px-4 py-3 text-sm text-charcoal focus:border-taupe focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sophia@example.com"
                  className="w-full border border-border-warm bg-cream px-4 py-3 text-sm text-charcoal focus:border-taupe focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-2">
                Inquiry Topic
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full border border-border-warm bg-cream px-4 py-3 text-sm text-charcoal focus:border-taupe focus:outline-none"
              >
                <option>Skin Consultation</option>
                <option>Hair Restoration &amp; Trichology</option>
                <option>Laser &amp; Biostimulators</option>
                <option>Dispensary &amp; Formulations</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-2">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your questions or preferred consultation times..."
                className="w-full border border-border-warm bg-cream px-4 py-3 text-sm text-charcoal focus:border-taupe focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-deep-brown py-4 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer"
            >
              Send Concierge Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
