"use client";

import React from "react";
import { FadeUp } from "./MotionPrimitives";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align = "left",
  className = "",
}: SectionHeaderProps) {
  const alignment = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <FadeUp className={`max-w-2xl ${alignment} ${className}`}>
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark mb-3">
        {eyebrow}
      </p>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-[-0.02em] text-charcoal leading-[1.15]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-sm sm:text-base text-muted-ink leading-[1.65]">
          {subtitle}
        </p>
      )}
    </FadeUp>
  );
}
