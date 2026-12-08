import { Header } from "@/components/sections/Header";
import { PhilosophyAndSpecialists } from "@/components/sections/PhilosophyAndSpecialists";
import { Footer } from "@/components/sections/Footer";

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
