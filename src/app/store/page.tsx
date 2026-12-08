import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { OnlineStore } from "@/components/pages/store/OnlineStoreSection";

export default function StorePage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        <OnlineStore />
      </main>
      <Footer />
    </div>
  );
}
