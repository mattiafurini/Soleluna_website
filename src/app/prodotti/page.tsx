import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppBookingBanner } from "@/components/WhatsAppBookingBanner";
import { ProdottiContent } from "./ProdottiContent";
import { getProducts } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: "Vetrina Prodotti Cosmetici | Soleluna Centro Estetico Ferrara",
  description:
    "Scopri i prodotti cosmetici domiciliari selezionati dal Centro Estetico Soleluna a San Martino, Ferrara: skincare viso, corpo, solari e cura mani & piedi da ritirare in salone.",
};

export default async function ProdottiPage() {
  const products = await getProducts();

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5]">
      <Header />
      <main className="flex-1">
        <ProdottiContent products={products} />
        <WhatsAppBookingBanner />
      </main>
      <Footer />
    </div>
  );
}
