import { Header } from "@/components/sections/Header";
import { HeroSection } from "@/components/sections/HeroSection";
import { TreatmentMenu } from "@/components/sections/TreatmentMenu";
import { PhilosophyAndSpecialists } from "@/components/sections/PhilosophyAndSpecialists";
import { OnlineStore } from "@/components/sections/OnlineStore";
import { Footer } from "@/components/sections/Footer";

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
