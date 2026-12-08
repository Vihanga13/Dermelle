"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Phone, MapPin } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/ui/SocialIcons";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { SectionHeader } from "@/components/ui/SectionHeader";

export default function ContactPage() {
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
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1 py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-14">
          {/* Left: Concierge Info */}
          <div className="lg:col-span-5">
            <SectionHeader
              eyebrow="PRIVATE CONCIERGE"
              title="Speak With Our Clinical Team"
              subtitle="Whether you are inquiring about a specific skin or hair protocol, post-procedure care, or private scheduling, our concierge responds within two business hours."
            />

            <div className="mt-10 space-y-6 border-t border-border-warm pt-8">
              <div className="flex items-start gap-4">
                <MapPin className="h-5 w-5 text-taupe shrink-0 mt-0.5" strokeWidth={1.25} />
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    Thalawathugoda Clinic
                  </p>
                  <p className="mt-1 text-sm text-charcoal">
                    No. 688, Pannipitiya Road, Thalawathugoda 10116, Sri Lanka
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Phone className="h-5 w-5 text-taupe shrink-0 mt-0.5" strokeWidth={1.25} />
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    Direct Line
                  </p>
                  <a
                    href="tel:+94764490954"
                    className="mt-1 inline-block text-sm text-charcoal hover:text-taupe-dark transition-colors"
                  >
                    +94 76 449 0954
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Mail className="h-5 w-5 text-taupe shrink-0 mt-0.5" strokeWidth={1.25} />
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    Concierge Email
                  </p>
                  <a
                    href="mailto:dermellesl@gmail.com"
                    className="mt-1 inline-block text-sm text-charcoal hover:text-taupe-dark transition-colors"
                  >
                    dermellesl@gmail.com
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-5 pt-2">
                <a
                  href="https://www.instagram.com/dermellesl/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-charcoal hover:text-taupe-dark transition-colors"
                >
                  <InstagramIcon className="h-4 w-4 text-taupe" />
                  Instagram
                </a>
                <a
                  href="https://www.facebook.com/dermellesl/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-charcoal hover:text-taupe-dark transition-colors"
                >
                  <FacebookIcon className="h-4 w-4 text-taupe" />
                  Facebook
                </a>
              </div>
            </div>
          </div>

          {/* Right: Inquiry Form */}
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
        </div>
      </main>
      <Footer />
    </div>
  );
}
