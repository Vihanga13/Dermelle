import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { BookingProvider } from "@/context/BookingContext";
import { CartDrawer } from "@/components/modals/CartDrawer";
import { BookingModal } from "@/components/modals/BookingModal";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "DERMELLE — Advanced Aesthetic Skin & Hair Clinic",
  description:
    "Clinical dermatology, aesthetic facial rejuvenation, and regenerative hair restoration delivered with quiet luxury.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${jakarta.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-cream text-charcoal font-sans antialiased"
      >
        <CartProvider>
          <BookingProvider>
            {children}
            <CartDrawer />
            <BookingModal />
          </BookingProvider>
        </CartProvider>
      </body>
    </html>
  );
}
