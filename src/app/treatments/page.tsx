import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { TreatmentMenu } from "@/components/pages/treatments/TreatmentMenu";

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
