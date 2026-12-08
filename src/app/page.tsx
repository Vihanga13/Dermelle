import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/pages/home/HeroSection";
import { TreatmentMenu } from "@/components/pages/treatments/TreatmentMenu";
import { PhilosophyAndSpecialists } from "@/components/pages/approach/PhilosophyAndSpecialists";
import { OnlineStore } from "@/components/pages/store/OnlineStoreSection";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <TreatmentMenu />
        <PhilosophyAndSpecialists />
        <OnlineStore />
      </main>
      <Footer />
    </div>
  );
}
