import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ClinicHeroSection } from "@/components/pages/clinic/ClinicHeroSection";
import { SanctuaryFeaturesSection } from "@/components/pages/clinic/SanctuaryFeaturesSection";
import { LocationAndHoursSection } from "@/components/pages/clinic/LocationAndHoursSection";

export default function ClinicPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <ClinicHeroSection />
        <SanctuaryFeaturesSection />
        <LocationAndHoursSection />
      </main>
      <Footer />
    </div>
  );
}
