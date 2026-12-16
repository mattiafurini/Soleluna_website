import { Suspense } from "react";
import { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PrenotaContent } from "./PrenotaContent";
import { getTreatments } from "@/sanity/lib/queries";
import { Loader2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Prenota Trattamento Online | Centro Estetico Soleluna San Martino Ferrara",
  description:
    "Fissa il tuo appuntamento per trattamenti viso, corpo, massaggi ed estetica al Centro Estetico Soleluna a San Martino, Ferrara. Scegli il tuo orario ideale, verificheremo l'agenda per darti la cabina riservata 1 a 1.",
  openGraph: {
    title: "Prenota Trattamento Online | Centro Estetico Soleluna",
    description:
      "Fissa il tuo momento di benessere al Centro Estetico Soleluna a San Martino, Ferrara. Cabina riservata 1 a 1, puntualità e cura artigianale.",
    type: "website",
    locale: "it_IT",
  },
};

function PrenotaLoadingFallback() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center py-20 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-[#f4ebe1] border border-[#d8c5b2] flex items-center justify-center text-[#9c7545] animate-spin mb-4">
        <Loader2 className="w-6 h-6" />
      </div>
      <p className="text-sm font-medium text-[#7a6d64] font-serif">
        Caricamento agenda Soleluna in corso...
      </p>
    </div>
  );
}

export default async function PrenotaPage() {
  const treatments = await getTreatments();

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5]">
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PrenotaLoadingFallback />}>
          <PrenotaContent services={treatments} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
