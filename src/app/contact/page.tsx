import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ConciergeInfoSection } from "@/components/pages/contact/ConciergeInfoSection";
import { InquiryFormSection } from "@/components/pages/contact/InquiryFormSection";
import { ClinicMapSection } from "@/components/pages/contact/ClinicMapSection";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1 py-16 lg:py-24">
        <div className="mx-auto max-w-[1520px] px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <ConciergeInfoSection />
          <InquiryFormSection />
        </div>
        <ClinicMapSection />
      </main>
      <Footer />
    </div>
  );
}
