"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Minus,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

type DrawerView = "bag" | "checkout" | "confirmed";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
  } = useCart();

  const [view, setView] = useState<DrawerView>("bag");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [orderRef, setOrderRef] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) closeCart();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeCart]);

  const handleClose = () => {
    closeCart();
    setTimeout(() => {
      if (view === "confirmed") setView("bag");
    }, 300);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `DRM-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);
    clearCart();
    setView("confirmed");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping Bag"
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

          {/* Slide-Over Panel */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.45, ease: LUXURY_EASE }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border-warm px-6 py-5">
              <div className="flex items-center gap-3">
                {view === "checkout" && (
                  <button
                    type="button"
                    onClick={() => setView("bag")}
                    aria-label="Back to bag"
                    className="p-1 text-muted-ink hover:text-charcoal cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.25} />
                  </button>
                )}
                <h2 className="font-serif text-2xl font-normal text-charcoal">
                  {view === "bag" && "Your Bag"}
                  {view === "checkout" && "Checkout"}
                  {view === "confirmed" && "Order Confirmed"}
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close shopping bag"
                className="p-1.5 text-muted-ink transition-colors hover:text-charcoal cursor-pointer"
              >
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {view === "bag" && (
                <>
                  {items.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center py-12">
                      <p className="font-serif text-2xl text-charcoal">
                        Your bag is empty
                      </p>
                      <p className="mt-2 text-sm text-muted-ink max-w-xs">
                        Explore our clinical skincare and follicular density
                        formulations to begin.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Complimentary Sample Indicator */}
                      <div className="flex items-center gap-3 bg-beige px-4 py-3 border border-border-warm">
                        <Sparkles
                          className="h-4 w-4 text-taupe shrink-0"
                          strokeWidth={1.25}
                        />
                        <p className="text-xs text-charcoal">
                          Complimentary <span className="font-medium">Lipid Recovery Vial</span>{" "}
                          included with your dispensary order.
                        </p>
                      </div>

                      <ul className="divide-y divide-border-warm">
                        {items.map(({ product, quantity }) => (
                          <li key={product.id} className="flex gap-4 py-5">
                            <div className="relative h-20 w-20 shrink-0 bg-beige overflow-hidden">
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            </div>
                            <div className="flex flex-1 flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h3 className="font-serif text-base text-charcoal leading-snug">
                                    {product.name}
                                  </h3>
                                  <p className="text-[11px] uppercase tracking-[0.12em] text-muted-ink mt-0.5">
                                    {product.volume}
                                  </p>
                                </div>
                                <p className="text-sm font-medium text-charcoal">
                                  ${product.price * quantity}
                                </p>
                              </div>

                              <div className="mt-3 flex items-center justify-between">
                                <div className="inline-flex items-center border border-border-warm">
                                  <button
                                    type="button"
                                    aria-label={`Decrease quantity of ${product.name}`}
                                    onClick={() =>
                                      updateQuantity(product.id, quantity - 1)
                                    }
                                    className="p-1.5 text-muted-ink hover:text-charcoal cursor-pointer"
                                  >
                                    <Minus
                                      className="h-3 w-3"
                                      strokeWidth={1.25}
                                    />
                                  </button>
                                  <span className="px-3 text-xs text-charcoal">
                                    {quantity}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={`Increase quantity of ${product.name}`}
                                    onClick={() =>
                                      updateQuantity(product.id, quantity + 1)
                                    }
                                    className="p-1.5 text-muted-ink hover:text-charcoal cursor-pointer"
                                  >
                                    <Plus
                                      className="h-3 w-3"
                                      strokeWidth={1.25}
                                    />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  aria-label={`Remove ${product.name}`}
                                  onClick={() => removeItem(product.id)}
                                  className="p-1 text-muted-ink hover:text-charcoal cursor-pointer"
                                >
                                  <Trash2
                                    className="h-4 w-4"
                                    strokeWidth={1.25}
                                  />
                                </button>
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {view === "checkout" && (
                <form
                  id="checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  className="space-y-5"
                >
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Elena Rostova"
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
                      placeholder="elena@example.com"
                      className="w-full border border-border-warm bg-cream px-4 py-3 text-sm text-charcoal focus:border-taupe focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-2">
                      Shipping Address
                    </label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="No. 688, Pannipitiya Road, Thalawathugoda 10116"
                      className="w-full border border-border-warm bg-cream px-4 py-3 text-sm text-charcoal focus:border-taupe focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink mb-2">
                      Payment Method
                    </label>
                    <div className="border border-border-warm bg-cream px-4 py-3 text-xs text-muted-ink">
                      Card ending in •••• 4242 (Encrypted Clinical Checkout)
                    </div>
                  </div>
                </form>
              )}

              {view === "confirmed" && (
                <div className="flex h-full flex-col items-center justify-center text-center py-10">
                  <CheckCircle2
                    className="h-10 w-10 text-taupe mb-4"
                    strokeWidth={1.25}
                  />
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    Reference {orderRef}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl text-charcoal">
                    Thank You, {fullName || "Guest"}
                  </h3>
                  <p className="mt-3 text-sm text-muted-ink max-w-xs leading-[1.65]">
                    Your clinical dispensary order has been received. A
                    confirmation receipt has been sent to{" "}
                    <span className="text-charcoal">{email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-8 bg-deep-brown px-8 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer"
                  >
                    Return to Clinic
                  </button>
                </div>
              )}
            </div>

            {/* Footer */}
            {view !== "confirmed" && items.length > 0 && (
              <div className="border-t border-border-warm bg-cream px-6 py-5 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-ink">Subtotal</span>
                  <span className="font-medium text-charcoal">${subtotal}</span>
                </div>
                {view === "bag" ? (
                  <button
                    type="button"
                    onClick={() => setView("checkout")}
                    className="w-full bg-deep-brown py-4 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer"
                  >
                    Proceed to Checkout
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="checkout-form"
                    className="w-full bg-deep-brown py-4 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer"
                  >
                    Complete Order · ${subtotal}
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
