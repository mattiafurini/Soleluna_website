"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  PRODUCTS,
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_LABELS,
  ProductCategory,
  ProductItem,
} from "@/data/products";
import { SALON_INFO } from "@/data/salon";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Droplets,
  Filter,
  Info,
  Loader2,
  MessageCircle,
  Phone,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { FadeIn } from "@/components/ui/MotionWrapper";

const PRODUCT_SEARCH_SYNONYMS: Record<ProductCategory, string[]> = {
  viso: ["viso", "skincare", "crema", "siero", "detergente", "mousse", "pelle", "ialuronico", "rossori"],
  corpo: ["corpo", "scrub", "esfoliante", "drenante", "gambe", "sali", "cellulite", "tonificante"],
  solari: ["solare", "solari", "spf", "protezione", "sole", "macchie", "uv"],
  "mani-piedi": ["mani", "piedi", "unghie", "cuticole", "talloni", "olio", "balsamo", "semipermanente"],
};

export function ProdottiContent({ products = PRODUCTS }: { products?: ProductItem[] }) {
  const [activeCategory, setActiveCategory] = useState<"all" | ProductCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Quick reservation modal state
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [honeypotWebsite, setHoneypotWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const pageOpenedAtRef = useRef<number>(0);

  useEffect(() => {
    pageOpenedAtRef.current = Date.now();
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesProduct = (product: ProductItem, query: string): boolean => {
    if (!query) return true;
    const categoryTerms = PRODUCT_SEARCH_SYNONYMS[product.category] || [];
    return (
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.benefit.toLowerCase().includes(query) ||
      (product.line?.toLowerCase().includes(query) ?? false) ||
      (product.skinType?.toLowerCase().includes(query) ?? false) ||
      categoryTerms.some((term) => term.includes(query) || query.includes(term))
    );
  };

  const categoryMatches = products.filter(
    (p) => (activeCategory === "all" || p.category === activeCategory) && matchesProduct(p, normalizedQuery)
  );
  const globalMatches = normalizedQuery ? products.filter((p) => matchesProduct(p, normalizedQuery)) : categoryMatches;
  const isCrossCategoryFallback =
    normalizedQuery !== "" && activeCategory !== "all" && categoryMatches.length === 0 && globalMatches.length > 0;
  const filteredProducts = isCrossCategoryFallback ? globalMatches : categoryMatches;

  const openReserveModal = (product: ProductItem) => {
    setSelectedProduct(product);
    setSubmissionError("");
    setIsSubmitted(false);
  };

  const closeReserveModal = () => {
    setSelectedProduct(null);
    setClientNotes("");
    setPrivacyAccepted(false);
    setHoneypotWebsite("");
    setSubmissionError("");
    setIsSubmitted(false);
  };

  const handleSubmitProductRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    if (!clientName.trim() || !clientPhone.trim()) {
      setSubmissionError("Inserisci nome e numero di telefono per ricevere la conferma.");
      return;
    }

    if (!privacyAccepted) {
      setSubmissionError("Accetta l'informativa sulla privacy per inviare la richiesta.");
      return;
    }

    setSubmissionError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: `Richiesta Prodotto: ${selectedProduct.name}`,
          duration: selectedProduct.format,
          formattedDate: "Ritiro in salone (da concordare)",
          slot: "Ritiro in salone",
          alternative: "Ritiro al prossimo appuntamento o passaggio in salone",
          clientNotes: clientNotes.trim(),
          name: clientName.trim(),
          phone: clientPhone.trim(),
          notes: clientNotes.trim()
            ? `Richiesta prodotto vetrina (${selectedProduct.format}) | Note: ${clientNotes.trim()}`
            : `Richiesta prodotto vetrina (${selectedProduct.format})`,
          website: honeypotWebsite,
          elapsedMs: pageOpenedAtRef.current > 0 ? Date.now() - pageOpenedAtRef.current : 0,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setSubmissionError(
          data?.error ||
            "Impossibile inviare la richiesta in questo momento. Scrivici su WhatsApp o chiamaci."
        );
        return;
      }

      setIsSubmitted(true);
    } catch {
      setSubmissionError(
        "Connessione non riuscita. Riprova tra poco oppure scrivici direttamente su WhatsApp."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-16 md:py-20 bg-[#faf8f5]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Back link */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#806f63] hover:text-[#9c7545] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Torna alla Home Page</span>
          </Link>
        </div>

        {/* Hero Title */}
        <FadeIn className="text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#9c7545] font-semibold bg-[#faf3eb] px-3.5 py-1 rounded-full border border-[#ebdccf]">
            <ShoppingBag className="w-3.5 h-3.5 text-[#b38b59]" />
            <span>Vetrina Homecare Soleluna</span>
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl text-[#2b2523] font-normal leading-tight">
            I Prodotti Selezionati per la Tua Routine a Casa
          </h1>
          <p className="text-sm sm:text-base text-[#594d45] leading-relaxed">
            Formule professionali scelte in salone per prolungare i benefici dei trattamenti in cabina. Nessuna vendita online impersonale: scopri le linee disponibili e chiedi consiglio ad Annalisa prima del ritiro in salone.
          </p>
        </FadeIn>

        {/* Search & Category Filter */}
        <FadeIn delay={0.1} className="mt-10 space-y-5">
          <div className="max-w-md mx-auto relative">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-[#9c7545] absolute left-4 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca un prodotto (es. siero, solare, scrub)..."
                aria-label="Cerca un prodotto nella vetrina"
                className="w-full pl-11 pr-10 py-2.5 sm:py-3 rounded-full bg-white border border-[#e3d4c6] text-xs sm:text-sm text-[#2b2523] placeholder:text-[#a69588] shadow-2xs focus:outline-none focus:border-[#b38b59] focus:ring-2 focus:ring-[#b38b59]/20 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Cancella ricerca"
                  className="absolute right-3 p-1 rounded-full text-[#806f63] hover:text-[#2b2523] hover:bg-[#f4ebe1] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-[#806f63] font-medium">
              <Filter className="w-3.5 h-3.5 text-[#b38b59]" />
              <span>Filtra per linea</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {PRODUCT_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.key;
                const count =
                  cat.key === "all"
                    ? products.length
                    : products.filter((p) => p.category === cat.key).length;

                return (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveCategory(cat.key)}
                    className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? "bg-[#9c7545] text-white shadow-sm"
                        : "bg-white text-[#52463e] hover:bg-[#f4ede4] border border-[#ebdccf]"
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        isActive ? "bg-white/20 text-white" : "bg-[#f0e6dc] text-[#7a6d64]"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </FadeIn>

        {/* Cross-category notice */}
        {isCrossCategoryFallback && (
          <div className="mt-6 p-3.5 px-4 rounded-2xl bg-[#faf3eb] border border-[#ecd7c4] text-xs text-[#7d6554] flex flex-wrap items-center justify-between gap-2 shadow-2xs">
            <span>
              Nessun risultato in{" "}
              <strong>{PRODUCT_CATEGORIES.find((c) => c.key === activeCategory)?.label}</strong>, ma
              abbiamo trovato <strong>{filteredProducts.length}</strong> prodotti correlati:
            </span>
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className="text-xs font-semibold text-[#9c7545] underline hover:text-[#7d5c34] cursor-pointer"
            >
              Mostra tutti i prodotti
            </button>
          </div>
        )}

        {/* Products Grid */}
        <div className="mt-8">
          {filteredProducts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-3xl p-10 text-center border border-[#e8dcd0] max-w-md mx-auto space-y-3 shadow-xs"
            >
              <div className="w-12 h-12 rounded-full bg-[#faf3eb] text-[#9c7545] flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-semibold text-lg text-[#2b2523]">
                Nessun prodotto trovato
              </h3>
              <p className="text-xs sm:text-sm text-[#7e6f66]">
                Nessun risultato corrisponde alla ricerca &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setSearchQuery("");
                }}
                className="mt-2 inline-flex items-center justify-center px-4 py-2 rounded-full bg-[#b38b59] text-white text-xs font-semibold hover:bg-[#9c7545] transition-colors cursor-pointer"
              >
                Mostra tutti i prodotti
              </button>
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence>
                {filteredProducts.map((product) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.3 }}
                    key={product.id}
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-[#ede2d6] ring-1 ring-[#b38b59]/15 hover:ring-[#b38b59]/35 shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between group overflow-hidden"
                  >
                    <div>
                      <div className="relative h-48 -mx-5 -mt-5 sm:-mx-6 sm:-mt-6 mb-4 overflow-hidden bg-[#faf3eb]">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px"
                          className="object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />

                        <span className="absolute top-3 left-3 inline-flex items-center text-[10px] font-semibold tracking-wider uppercase text-[#735229] bg-white/95 backdrop-blur-md border border-[#ebdccf] px-2.5 py-0.5 rounded-full shadow-2xs">
                          {PRODUCT_CATEGORY_LABELS[product.category]}
                        </span>

                        {product.featured && (
                          <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-[10px] font-semibold text-[#8f6636] bg-white/95 backdrop-blur-md border border-[#ebdccf] px-2.5 py-0.5 rounded-full shadow-2xs">
                            <Sparkles className="w-2.5 h-2.5 text-[#b38b59]" />
                            Consigliato
                          </span>
                        )}
                      </div>

                      {product.line && (
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-[#9c7545] block mb-1">
                          {product.line}
                        </span>
                      )}

                      <h3 className="font-serif text-base sm:text-lg font-semibold text-[#2b2523] leading-snug mb-1.5 group-hover:text-[#9c7545] transition-colors">
                        {product.name}
                      </h3>

                      <p className="text-xs sm:text-sm text-[#665a52] leading-relaxed">
                        {product.description}
                      </p>

                      <div className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8a6839] bg-[#faf3ea] px-2.5 py-1 rounded-lg border border-[#edd8c4]">
                        <Sparkles className="w-3 h-3 text-[#b38b59] shrink-0" />
                        <span>{product.benefit}</span>
                      </div>

                      {product.skinType && (
                        <p className="mt-2.5 text-[11px] text-[#7a6d64] leading-snug">
                          <strong className="font-medium text-[#5a4e46]">Indicato per:</strong>{" "}
                          {product.skinType}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-[#f2e7dc] flex items-center justify-between gap-3">
                      <div className="flex flex-col">
                        <span className="flex items-center gap-1.5 text-xs text-[#7a6d64] font-medium">
                          <Droplets className="w-3.5 h-3.5 text-[#9c7545]" />
                          <span>Formato {product.format}</span>
                        </span>
                        <span className="text-[10px] text-[#9c897d]">
                          Ritiro e consulenza in salone
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openReserveModal(product)}
                        className="inline-flex items-center gap-1.5 py-2 px-3.5 text-xs font-semibold rounded-full bg-[#2b2523] hover:bg-[#433834] text-white shadow-2xs hover:shadow transition-all shrink-0 cursor-pointer group/btn"
                      >
                        <ShoppingBag className="w-3.5 h-3.5 text-[#e0c4a4] group-hover/btn:scale-110 transition-transform" />
                        <span>Metti da parte</span>
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Personalized Beauty Routine Banner */}
        <FadeIn
          delay={0.2}
          className="mt-16 rounded-[32px] bg-gradient-to-br from-[#faf4ee] via-[#f7eee4] to-[#f0e3d5] p-7 sm:p-10 border border-[#e5d5c5] shadow-xs text-center max-w-3xl mx-auto space-y-5"
        >
          <div className="inline-block text-[11px] uppercase tracking-widest font-semibold text-[#9c7545] bg-white/80 px-3.5 py-1 rounded-full border border-[#ebdccf]">
            Consiglio Su Misura in Salone
          </div>

          <h3 className="font-serif text-2xl sm:text-3xl text-[#2b2523] leading-snug">
            Vuoi sapere quale prodotto è{" "}
            <span className="italic font-normal text-[#9c7545]">adatto alla tua pelle?</span>
          </h3>

          <p className="text-xs sm:text-sm text-[#594d45] leading-relaxed max-w-xl mx-auto">
            Ogni pelle reagisce in modo diverso a seconda della stagione. Annalisa ti consiglia sempre la combinazione più adatta durante il trattamento o con un messaggio veloce prima del ritiro in salone.
          </p>

          <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a
              href={`https://wa.me/${SALON_INFO.whatsappNumber}?text=${encodeURIComponent(
                "Ciao Soleluna! ✨ Vorrei un consiglio sui prodotti domiciliari più adatti alla mia pelle."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#128C7E] hover:bg-[#0c6b60] text-white font-medium text-xs shadow-xs hover:shadow transition-all"
            >
              <MessageCircle className="w-4 h-4 text-white" />
              <span>Chiedi Consiglio su WhatsApp</span>
            </a>

            <Link
              href="/prenota"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#2b2523] hover:bg-[#433834] text-white font-medium text-xs shadow-xs hover:shadow transition-all"
            >
              <Calendar className="w-4 h-4 text-[#e0c4a4]" />
              <span>Prenota Check-up in Cabina</span>
            </Link>
          </div>
        </FadeIn>
      </div>

      {/* Quick Product Reservation Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#ebdccf] relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={closeReserveModal}
              aria-label="Chiudi finestra"
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-[#faf4ee] text-[#7a6d64] hover:text-[#2b2523] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {isSubmitted ? (
              <div className="py-4 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-2xl text-[#2b2523]">
                  Richiesta inviata, {clientName}!
                </h3>
                <p className="text-xs sm:text-sm text-[#61554c] leading-relaxed">
                  Abbiamo ricevuto la richiesta per <strong>{selectedProduct.name}</strong> ({selectedProduct.format}). L&apos;estetista controllerà la disponibilità sullo scaffale e ti contatterà al{" "}
                  <strong>{clientPhone}</strong> per confermarti quando passare in salone.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={closeReserveModal}
                    className="px-6 py-2.5 rounded-full bg-[#2b2523] text-white text-xs font-semibold hover:bg-[#433834] cursor-pointer"
                  >
                    Torna alla Vetrina
                  </button>
                  <a
                    href={`tel:${SALON_INFO.phone.replace(/\s+/g, "")}`}
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full border border-[#d8c5b2] text-[#2b2523] text-xs font-semibold hover:bg-[#faf6f1]"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#9c7545]" />
                    <span>Chiama il Salone</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitProductRequest} className="space-y-4">
                <div className="pr-8">
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-[#9c7545]">
                    Ritiro in Salone • Nessun Pagamento Online
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl text-[#2b2523] mt-1">
                    Metti da parte il prodotto
                  </h3>
                  <p className="text-xs text-[#73655c] mt-1">
                    <strong>{selectedProduct.name}</strong> ({selectedProduct.format})
                  </p>
                </div>

                {submissionError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs space-y-2">
                    <div className="flex items-start gap-2">
                      <Info className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{submissionError}</span>
                    </div>
                    <a
                      href={`https://wa.me/${SALON_INFO.whatsappNumber}?text=${encodeURIComponent(
                        `Ciao Soleluna! ✨ Vorrei sapere se è disponibile il prodotto "${selectedProduct.name}" (${selectedProduct.format}) per il ritiro in salone.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#128C7E] text-white font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chiedi su WhatsApp</span>
                    </a>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#2b2523] mb-1">
                    Nome e Cognome <span className="text-[#9c7545]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a39488]" />
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="es. Laura Rossi"
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-[#faf8f5] border border-[#ebdccf] focus:outline-none focus:ring-2 focus:ring-[#9c7545]/40 text-[#2b2523]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2b2523] mb-1">
                    Cellulare (per conferma disponibilità) <span className="text-[#9c7545]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a39488]" />
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="es. 340 1234567"
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-[#faf8f5] border border-[#ebdccf] focus:outline-none focus:ring-2 focus:ring-[#9c7545]/40 text-[#2b2523]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2b2523] mb-1">
                    Note (facoltativo)
                  </label>
                  <textarea
                    rows={2}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="es. Passo a ritirarlo giovedì pomeriggio oppure al mio prossimo appuntamento"
                    className="w-full p-3 text-xs sm:text-sm rounded-xl bg-[#faf8f5] border border-[#ebdccf] focus:outline-none focus:ring-2 focus:ring-[#9c7545]/40 text-[#2b2523]"
                  />
                </div>

                {/* Honeypot anti-bot field */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none"
                >
                  <label htmlFor="product-website">Sito web</label>
                  <input
                    id="product-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypotWebsite}
                    onChange={(e) => setHoneypotWebsite(e.target.value)}
                  />
                </div>

                <div className="flex items-start gap-2.5 text-xs text-[#73655c]">
                  <input
                    type="checkbox"
                    id="product-privacy-check"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-[#9c7545] focus:ring-[#9c7545]"
                  />
                  <label htmlFor="product-privacy-check" className="cursor-pointer text-[11px] leading-tight">
                    Acconsento al trattamento dei miei dati personali ai sensi del GDPR per gestire la richiesta di ritiro in salone (
                    <Link
                      href="/privacy"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#9c7545] underline underline-offset-2 hover:text-[#2b2523]"
                    >
                      leggi l&apos;informativa privacy
                    </Link>
                    ).
                  </label>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#2b2523] hover:bg-[#433834] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-[#e0c4a4]" />
                        <span>Invio richiesta...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-[#e0c4a4]" />
                        <span>Invia Richiesta al Salone</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
