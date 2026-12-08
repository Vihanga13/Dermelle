import { Header } from "@/components/sections/Header";
import { TreatmentMenu } from "@/components/sections/TreatmentMenu";
import { Footer } from "@/components/sections/Footer";

export default function TreatmentsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <TreatmentMenu />
      </main>
      <Footer />
    </div>
  );
}
