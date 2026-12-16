import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppBookingBanner } from "@/components/WhatsAppBookingBanner";
import { TrattamentiContent } from "./TrattamentiContent";
import { getTreatments } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: "Trattamenti & Servizi | Soleluna Centro Estetico Ferrara",
  description:
    "Scopri il listino completo dei trattamenti viso, corpo, massaggi relax, epilazione e semipermanente del Centro Estetico Soleluna a San Martino, Ferrara. Prenota su WhatsApp.",
};

export default async function TrattamentiPage() {
  const treatments = await getTreatments();

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5]">
      <Header />
      <main className="flex-1">
        <TrattamentiContent services={treatments} />
        <WhatsAppBookingBanner />
      </main>
      <Footer />
    </div>
  );
}

