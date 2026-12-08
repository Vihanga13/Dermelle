import { Header } from "@/components/sections/Header";
import { OnlineStore } from "@/components/sections/OnlineStore";
import { Footer } from "@/components/sections/Footer";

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
