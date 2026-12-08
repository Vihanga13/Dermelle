import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/pages/home/HeroSection";
import { TreatmentsSection } from "@/components/pages/home/TreatmentsSection";
import { ApproachSection } from "@/components/pages/home/ApproachSection";
import { StoreSection } from "@/components/pages/home/StoreSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <TreatmentsSection />
        <ApproachSection />
        <StoreSection />
      </main>
      <Footer />
    </div>
  );
}
