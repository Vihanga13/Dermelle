import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PhilosophyAndSpecialists } from "@/components/pages/approach/PhilosophyAndSpecialists";

export default function ApproachPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <PhilosophyAndSpecialists />
      </main>
      <Footer />
    </div>
  );
}
