"use client";

import React from "react";

interface LuxuryButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export function LuxuryButton({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: LuxuryButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-sans text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed";

  const variants = {
    primary:
      "bg-deep-brown text-cream hover:bg-taupe-dark active:scale-[0.99]",
    secondary:
      "border border-border-warm bg-transparent text-charcoal hover:bg-beige hover:border-taupe",
    ghost:
      "bg-transparent text-charcoal hover:text-taupe-dark",
  };

  const sizes = {
    sm: "px-4 py-2.5",
    md: "px-6 py-3.5",
    lg: "px-8 py-4",
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
