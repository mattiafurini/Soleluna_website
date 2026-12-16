"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  Calendar as CalendarIcon,
  Clock,
  Sparkles,
  CheckCircle2,
  User,
  Phone,
  Mail,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Check,
  Heart,
  Search,
  MapPin,
  HelpCircle,
  RotateCcw,
  Send,
  Loader2,
  Info,
} from "lucide-react";
import { SALON_INFO, SERVICES, ServiceItem } from "@/data/salon";
import { SolelunaLogoIcon } from "@/components/SolelunaLogoIcon";

// Special consultation service for undecided clients
const CONSULTATION_SERVICE: ServiceItem = {
  id: "consulenza-cute",
  category: "viso",
  name: "Consulenza Personalizzata & Check-up Cute in Cabina",
  description:
    "Non sai quale trattamento è più adatto alle tue esigenze? Fisseremo un momento dedicato in cabina: analizzeremo il tuo biotipo cutaneo e concorderemo insieme il percorso migliore per te.",
  duration: "30 min",
  benefit: "Analisi Cute Gratuita & Piano Su Misura",
  popular: true,
};

const CATEGORIES = [
  { id: "tutti", label: "Tutti" },
  { id: "viso", label: "Viso" },
  { id: "corpo", label: "Corpo" },
  { id: "massaggi", label: "Massaggi" },
  { id: "epilazione", label: "Epilazione" },
  { id: "mani-piedi", label: "Mani & Piedi" },
];

const ALTERNATIVE_CHIPS = [
  "Nessuna (preferisco solo questo orario)",
  "Altro orario nello stesso giorno",
  "Stesso orario il giorno successivo",
  "Flessibile in qualsiasi momento del pomeriggio",
  "Flessibile al mattino",
];

const MONTH_NAMES = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];

const WEEKDAY_NAMES = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

export function PrenotaContent({ services = SERVICES }: { services?: ServiceItem[] }) {
  const allServicesWithConsultation = useMemo(
    () => [CONSULTATION_SERVICE, ...services],
    [services]
  );

  const searchParams = useSearchParams();
  const initialServiceQuery = searchParams.get("servizio") || searchParams.get("trattamento") || "";

  // Step state: 1 = Trattamento, 2 = Data & Ora, 3 = Dati Cliente, 4 = Riepilogo & Invio
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Selected treatment
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(() => {
    if (!initialServiceQuery) return null;
    const found = allServicesWithConsultation.find(
      (s) => s.name.toLowerCase() === initialServiceQuery.toLowerCase() || s.id === initialServiceQuery
    );
    return found || null;
  });

  const [activeCategory, setActiveCategory] = useState("tutti");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCatalogModal, setShowCatalogModal] = useState(false);

  // Step 2: Date & Slot
  // Initialize calendar view to today
  const [calendarViewDate, setCalendarViewDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    // Default to tomorrow or next open day
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    // If tomorrow is Saturday (6) or Sunday (0), move to Monday
    if (tomorrow.getDay() === 6) tomorrow.setDate(tomorrow.getDate() + 2);
    else if (tomorrow.getDay() === 0) tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  });

  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [selectedAlternative, setSelectedAlternative] = useState<string>(ALTERNATIVE_CHIPS[0]);
  const [customAlternative, setCustomAlternative] = useState<string>("");

  // Step 3: Client info
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [honeypotWebsite, setHoneypotWebsite] = useState("");
  const formOpenedAtRef = useRef<number>(0);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submissionError, setSubmissionError] = useState("");

  useEffect(() => {
    formOpenedAtRef.current = Date.now();
  }, []);

  // Sync initial query if query string changes
  useEffect(() => {
    if (initialServiceQuery) {
      const found = allServicesWithConsultation.find(
        (s) => s.name.toLowerCase() === initialServiceQuery.toLowerCase() || s.id === initialServiceQuery
      );
      if (found) {
        setSelectedService(found);
      }
    }
  }, [initialServiceQuery, allServicesWithConsultation]);

  // Reset form
  const handleResetForm = () => {
    setSelectedService(null);
    setSelectedSlot("");
    setClientName("");
    setClientPhone("");
    setClientEmail("");
    setClientNotes("");
    setPrivacyAccepted(false);
    setHoneypotWebsite("");
    formOpenedAtRef.current = Date.now();
    setSubmissionError("");
    setIsSubmitted(false);
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Reset form when clicking "Prenota Online" while already on /prenota
  useEffect(() => {
    window.addEventListener("soleluna:reset-booking", handleResetForm);
    return () => window.removeEventListener("soleluna:reset-booking", handleResetForm);
  }, []);

  // Filter services for catalog
  const filteredServices = useMemo(() => {
    return allServicesWithConsultation.filter((s) => {
      const matchesCategory = activeCategory === "tutti" || s.category === activeCategory;
      const matchesSearch =
        searchQuery.trim() === "" ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (s.benefit && s.benefit.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, allServicesWithConsultation]);

  // Calendar calculations
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const currentYear = calendarViewDate.getFullYear();
  const currentMonth = calendarViewDate.getMonth();

  // Days in month
  const daysInMonth = useMemo(() => {
    return new Date(currentYear, currentMonth + 1, 0).getDate();
  }, [currentYear, currentMonth]);

  // First day of week index (0 = Monday, 6 = Sunday)
  const firstDayIndex = useMemo(() => {
    let day = new Date(currentYear, currentMonth, 1).getDay();
    // JS getDay(): 0 = Sun, 1 = Mon ...
    return day === 0 ? 6 : day - 1;
  }, [currentYear, currentMonth]);

  // Previous month navigation guard
  const canGoPrevMonth = useMemo(() => {
    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    return calendarViewDate > thisMonthStart;
  }, [calendarViewDate, today]);

  // Next month navigation guard (max 3 months ahead)
  const canGoNextMonth = useMemo(() => {
    const maxFuture = new Date(today.getFullYear(), today.getMonth() + 3, 1);
    return calendarViewDate < maxFuture;
  }, [calendarViewDate, today]);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    setCalendarViewDate(new Date(currentYear, currentMonth - 1, 1));
  };

  const handleNextMonth = () => {
    if (!canGoNextMonth) return;
    setCalendarViewDate(new Date(currentYear, currentMonth + 1, 1));
  };

  // Check day details
  const getDayInfo = (dayNumber: number) => {
    const d = new Date(currentYear, currentMonth, dayNumber);
    d.setHours(0, 0, 0, 0);
    const dayOfWeek = d.getDay(); // 0 is Sunday, 6 is Saturday
    const isPast = d < today;
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Closed Sat & Sun
    const isSelected =
      selectedDate !== null &&
      selectedDate.getFullYear() === d.getFullYear() &&
      selectedDate.getMonth() === d.getMonth() &&
      selectedDate.getDate() === d.getDate();
    const isToday =
      today.getFullYear() === d.getFullYear() &&
      today.getMonth() === d.getMonth() &&
      today.getDate() === d.getDate();

    return {
      date: d,
      isPast,
      isWeekend,
      isSelected,
      isToday,
      isAvailable: !isPast && !isWeekend,
      dayOfWeek,
    };
  };

  // Get available slots for the selected date
  const availableSlots = useMemo(() => {
    if (!selectedDate) return [];
    const dayOfWeek = selectedDate.getDay();

    // Lunedì (1), Mercoledì (3), Venerdì (5): 10:30 - 19:30 (Orario Continuato)
    if (dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5) {
      return [
        { time: "10:30", label: "10:30 - 11:30", period: "mattina" },
        { time: "11:30", label: "11:30 - 12:30", period: "mattina" },
        { time: "12:30", label: "12:30 - 13:30", period: "mattina" },
        { time: "14:30", label: "14:30 - 15:30", period: "pomeriggio" },
        { time: "15:30", label: "15:30 - 16:30", period: "pomeriggio" },
        { time: "16:30", label: "16:30 - 17:30", period: "pomeriggio" },
        { time: "17:30", label: "17:30 - 18:30", period: "pomeriggio" },
        { time: "18:30", label: "18:30 - 19:30", period: "pomeriggio" },
      ];
    }

    // Martedì (2), Giovedì (4): 09:00 - 13:00 e 15:30 - 19:30
    if (dayOfWeek === 2 || dayOfWeek === 4) {
      return [
        { time: "09:00", label: "09:00 - 10:00", period: "mattina" },
        { time: "10:00", label: "10:00 - 11:00", period: "mattina" },
        { time: "11:00", label: "11:00 - 12:00", period: "mattina" },
        { time: "12:00", label: "12:00 - 13:00", period: "mattina" },
        { time: "15:30", label: "15:30 - 16:30", period: "pomeriggio" },
        { time: "16:30", label: "16:30 - 17:30", period: "pomeriggio" },
        { time: "17:30", label: "17:30 - 18:30", period: "pomeriggio" },
        { time: "18:30", label: "18:30 - 19:30", period: "pomeriggio" },
      ];
    }

    return [];
  }, [selectedDate]);

  // Format date in Italian: "Giovedì 26 Novembre 2026"
  const formattedSelectedDate = useMemo(() => {
    if (!selectedDate) return "";
    const options: Intl.DateTimeFormatOptions = {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    };
    const str = selectedDate.toLocaleDateString("it-IT", options);
    return str.charAt(0).toUpperCase() + str.slice(1);
  }, [selectedDate]);

  // Generate WhatsApp message
  const generateWhatsAppMessage = () => {
    const serviceName = selectedService ? selectedService.name : "Consulenza da definire in salone";
    const serviceDuration = selectedService ? selectedService.duration : "30-60 min";
    const slotString = selectedSlot ? `${selectedSlot} (sessione 1h)` : "Orario da concordare";
    const altString =
      selectedAlternative === "Altra preferenza..."
        ? customAlternative || "Flessibile"
        : selectedAlternative;

    return `✨ *RICHIESTA DI PRENOTAZIONE SOLELUNA* ✨
────────────────────────
👤 *Cliente:* ${clientName || "Non specificato"}
📞 *Telefono:* ${clientPhone || "Non specificato"}${clientEmail ? `\n✉️ *Email:* ${clientEmail}` : ""}
💆 *Trattamento:* ${serviceName} (${serviceDuration})
📅 *Data richiesta:* ${formattedSelectedDate || "Da concordare"}
⏰ *Orario preferito:* ${slotString}
🔄 *Alternativa indicata:* ${altString}${clientNotes ? `\n📝 *Note particolari:* "${clientNotes}"` : ""}
────────────────────────
Gentile Soleluna, vi chiedo cortesemente di verificare la disponibilità nell'agenda del salone per confermare l'appuntamento. Grazie mille!`;
  };

  // Submit handler (API + internal email notification)
  const handleSubmitBooking = async () => {
    if (!clientName.trim() || !clientPhone.trim()) {
      setSubmissionError("Per favore compila il tuo nome e il recapito telefonico per confermare.");
      setCurrentStep(3);
      return;
    }

    setSubmissionError("");
    setIsSubmitting(true);

    const serviceName = selectedService ? selectedService.name : "Consulenza da definire in salone";
    const serviceDuration = selectedService ? selectedService.duration : "Circa 60 min";
    const altString =
      selectedAlternative === "Altra preferenza..."
        ? customAlternative || "Flessibile"
        : selectedAlternative;

    const fullNotes = [
      clientNotes ? `Note: ${clientNotes}` : "",
      altString ? `Alternativa desiderata: ${altString}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: serviceName,
          duration: serviceDuration,
          date: selectedDate ? selectedDate.toISOString() : new Date().toISOString(),
          formattedDate: formattedSelectedDate || "Da concordare",
          slot: selectedSlot || "orario da concordare",
          alternative: altString,
          clientNotes,
          name: clientName,
          phone: clientPhone,
          email: clientEmail,
          notes: fullNotes,
          website: honeypotWebsite,
          elapsedMs: formOpenedAtRef.current > 0 ? Date.now() - formOpenedAtRef.current : 0,
        }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setSubmissionError(
          data?.error ||
            "Non è stato possibile inviare la richiesta in questo momento. Contattaci su WhatsApp o telefonicamente."
        );
        return;
      }

      setIsSubmitted(true);
    } catch (err) {
      console.warn("Errore di connessione invio richiesta:", err);
      setSubmissionError(
        "Connessione non riuscita. Riprova tra un attimo oppure inviaci direttamente la richiesta su WhatsApp."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-16 md:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ======================================================== */}
        {/* TOP HERO BRANDING */}
        {/* ======================================================== */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f4ebe1] border border-[#e2d0bf] text-xs font-semibold uppercase tracking-widest text-[#9c7545]">
            <SolelunaLogoIcon className="w-3.5 h-3.5" />
            <span>Prenotazioni & Disponibilità</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#2b2523] leading-tight">
            Fissa il tuo momento di <span className="italic font-normal text-[#9c7545]">quiete</span>
          </h1>

          <p className="text-sm sm:text-base text-[#61554c] leading-relaxed max-w-2xl mx-auto">
            Scegli il trattamento e la data ideale per la tua seduta. Per garantirti{" "}
            <strong>massima riservatezza e cabina 1 a 1 senza attese</strong>, l&apos;estetista
            verificherà personalmente l&apos;agenda e ti confermerà l&apos;orario definitivo su WhatsApp.
          </p>

          {/* 3 Quiet Luxury Reassurance Badges */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 text-xs text-[#6e5f55]">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#ebdccf] shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#9c7545]" />
              <span>Cabina Riservata 1 a 1</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#ebdccf] shadow-2xs">
              <Heart className="w-3.5 h-3.5 text-[#9c7545]" />
              <span>Puntualità Assoluta</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#ebdccf] shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Nessun Pagamento Anticipato</span>
            </span>
          </div>
        </div>

        {/* ======================================================== */}
        {/* STEP PROGRESS BAR */}
        {/* ======================================================== */}
        {!isSubmitted && (
          <div className="mb-10 max-w-2xl mx-auto">
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { step: 1, label: "1. Trattamento" },
                { step: 2, label: "2. Data & Ora" },
                { step: 3, label: "3. I Tuoi Dati" },
                { step: 4, label: "4. Riepilogo" },
              ].map((item) => {
                const isActive = currentStep === item.step;
                const isPassed = currentStep > item.step;
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      // Allow navigating back or to steps already completed
                      if (item.step < currentStep) setCurrentStep(item.step as 1 | 2 | 3 | 4);
                    }}
                    className={`py-2 px-1 text-xs font-medium rounded-xl border transition-all text-center flex flex-col items-center justify-center gap-1 ${
                      isActive
                        ? "bg-[#2b2523] text-white border-[#2b2523] shadow-xs"
                        : isPassed
                        ? "bg-[#f4ebe1] text-[#9c7545] border-[#dfcdbe] hover:bg-[#ede0d2] cursor-pointer"
                        : "bg-white/60 text-[#a8998d] border-[#ebe1d6] cursor-not-allowed opacity-60"
                    }`}
                  >
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden font-semibold">{item.step}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MAIN STEP CONTAINER */}
        {/* ======================================================== */}
        <div className="bg-white rounded-[32px] sm:rounded-[36px] border border-[#f0e4d7] ring-1 ring-[#b38b59]/15 shadow-xl p-5 sm:p-8 md:p-12 relative overflow-hidden">
          {/* Subtle luxury glow backdrop */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#ebdccf]/20 rounded-full blur-3xl pointer-events-none -z-0" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-50/30 rounded-full blur-3xl pointer-events-none -z-0" />

          {/* ======================================================== */}
          {/* STEP 1: TRATTAMENTO */}
          {/* ======================================================== */}
          {currentStep === 1 && !isSubmitted && (
            <div className="space-y-8 relative z-10">
              <div className="border-b border-[#f2e7dc] pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#2b2523]">
                    1. Scegli il tuo Trattamento
                  </h2>
                  <p className="text-xs sm:text-sm text-[#73655c] mt-1">
                    Seleziona il percorso desiderato oppure scegli una consulenza personalizzata con check-up cutaneo in salone.
                  </p>
                </div>

                {selectedService && (
                  <button
                    type="button"
                    onClick={() => setShowCatalogModal(true)}
                    className="self-start sm:self-auto text-xs font-semibold text-[#9c7545] hover:text-[#2b2523] underline underline-offset-4"
                  >
                    Cambia trattamento
                  </button>
                )}
              </div>

              {/* Already selected treatment card highlight */}
              {selectedService ? (
                <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-[#fdfbf8] to-[#f7efe6] border-2 border-[#b38b59] shadow-sm relative">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#ebdccf] text-[#805f37] text-[11px] font-semibold uppercase tracking-wider">
                        <Check className="w-3.5 h-3.5 text-[#9c7545]" />
                        <span>Trattamento Selezionato</span>
                      </div>
                      <h3 className="font-serif text-xl sm:text-2xl text-[#2b2523] font-semibold">
                        {selectedService.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#61554c] leading-relaxed max-w-2xl">
                        {selectedService.description}
                      </p>
                      <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#73655c]">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <Clock className="w-3.5 h-3.5 text-[#9c7545]" />
                          <span>{selectedService.duration}</span>
                        </span>
                        {selectedService.benefit && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{selectedService.benefit}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowCatalogModal(true)}
                      className="shrink-0 p-2 text-xs font-medium text-[#805f37] bg-white border border-[#dfcdbe] rounded-full hover:bg-[#faf4ee] transition-colors"
                      title="Cambia trattamento"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#ebdccf] flex flex-col sm:flex-row items-center justify-between gap-4">
                    <span className="text-xs text-[#7a6d64] italic">
                      Durata stimata per l&apos;agenda: circa 1 ora.
                    </span>

                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#2b2523] hover:bg-[#433834] text-white text-xs sm:text-sm font-semibold tracking-wide shadow-md hover:shadow-lg transition-all"
                    >
                      <span>Continua: Scegli Data e Ora</span>
                      <ArrowRight className="w-4 h-4 text-[#e0c4a4]" />
                    </button>
                  </div>
                </div>
              ) : (
                /* No treatment selected yet: show full selection menu */
                <div className="space-y-6">
                  {/* VIP Consultation Highlight Card at Top */}
                  <div
                    onClick={() => {
                      setSelectedService(CONSULTATION_SERVICE);
                      setCurrentStep(2);
                    }}
                    className="p-5 sm:p-6 rounded-2xl bg-gradient-to-tr from-[#faf4ee] to-[#f2e4d4] border-2 border-[#d8b88d] hover:border-[#9c7545] shadow-xs hover:shadow-md cursor-pointer transition-all group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 border border-[#dfcdbe] text-[11px] font-semibold uppercase tracking-wider text-[#9c7545]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Opzione Consigliata per Nuove Clienti</span>
                        </div>
                        <h3 className="font-serif text-xl sm:text-2xl text-[#2b2523] group-hover:text-[#9c7545] transition-colors">
                          {CONSULTATION_SERVICE.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#61554c] leading-relaxed max-w-2xl">
                          {CONSULTATION_SERVICE.description}
                        </p>
                        <div className="flex items-center gap-3 text-xs text-[#7a6d64] font-medium pt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#9c7545]" />
                            <span>{CONSULTATION_SERVICE.duration}</span>
                          </span>
                          <span className="text-emerald-700 font-semibold">• Check-up Gratuito</span>
                        </div>
                      </div>

                      <div className="shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#2b2523] group-hover:bg-[#433834] text-white text-xs font-semibold shadow-xs">
                          <span>Seleziona Questa</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#e0c4a4]" />
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="space-y-4 pt-2">
                    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                      {/* Search Input */}
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a39488]" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cerca trattamento (es. pulizia viso, scrub, relax, pedicure...)"
                          className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-full bg-[#faf8f5] border border-[#ebdccf] focus:outline-none focus:ring-2 focus:ring-[#9c7545]/40 text-[#2b2523]"
                        />
                      </div>

                      {/* Categories Pill Tabs */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                        {CATEGORIES.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setActiveCategory(cat.id)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                              activeCategory === cat.id
                                ? "bg-[#2b2523] text-white shadow-2xs"
                                : "bg-[#f4ebe1] hover:bg-[#ede0d2] text-[#6b5d53]"
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Services Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[460px] overflow-y-auto pr-1">
                      {filteredServices.map((srv) => (
                        <div
                          key={srv.id}
                          onClick={() => {
                            setSelectedService(srv);
                            setCurrentStep(2);
                          }}
                          className="p-4 sm:p-5 rounded-2xl bg-[#faf8f5] hover:bg-white border border-[#ebdccf] hover:border-[#b38b59] hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] text-[#9c7545]">
                              <span className="uppercase tracking-widest font-semibold">
                                {srv.category}
                              </span>
                              <span className="flex items-center gap-1 text-[#7a6d64]">
                                <Clock className="w-3 h-3 text-[#9c7545]" />
                                <span>{srv.duration}</span>
                              </span>
                            </div>

                            <h4 className="font-serif text-base sm:text-lg text-[#2b2523] group-hover:text-[#9c7545] font-semibold transition-colors">
                              {srv.name}
                            </h4>

                            <p className="text-xs text-[#6e5f55] line-clamp-2 leading-relaxed">
                              {srv.description}
                            </p>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-[#ebdccf]/60 flex items-center justify-between text-xs">
                            <span className="text-[#87786e] font-medium text-[11px]">
                              {srv.benefit || "Trattamento personalizzato"}
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#9c7545] group-hover:translate-x-0.5 transition-transform">
                              <span>Scegli</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 2: DATA & ORARIO (INTERACTIVE CALENDAR) */}
          {/* ======================================================== */}
          {currentStep === 2 && !isSubmitted && (
            <div className="space-y-8 relative z-10">
              <div className="border-b border-[#f2e7dc] pb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#2b2523]">
                    2. Scegli Giorno e Orario Ideale
                  </h2>
                  <p className="text-xs sm:text-sm text-[#73655c] mt-1">
                    Trattamento:{" "}
                    <strong>{selectedService ? selectedService.name : "Consulenza"}</strong> • Durata stimata ~1 ora.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="self-start sm:self-auto text-xs font-semibold text-[#9c7545] hover:text-[#2b2523] flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Cambia trattamento</span>
                </button>
              </div>

              {/* 2-Column Layout: Calendar on Left, Time Slots on Right */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* CALENDAR COLUMN */}
                <div className="lg:col-span-7 bg-[#faf8f5] p-5 sm:p-6 rounded-3xl border border-[#ebdccf] space-y-5">
                  {/* Calendar Month Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#9c7545] font-semibold">
                        Agenda Salone
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl text-[#2b2523] font-semibold capitalize">
                        {MONTH_NAMES[currentMonth]} {currentYear}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        disabled={!canGoPrevMonth}
                        aria-label="Mese precedente"
                        className={`p-2 rounded-full border transition-colors ${
                          canGoPrevMonth
                            ? "bg-white border-[#ebdccf] text-[#2b2523] hover:bg-[#f4ebe1]"
                            : "bg-stone-100 border-stone-200 text-stone-300 cursor-not-allowed"
                        }`}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        disabled={!canGoNextMonth}
                        aria-label="Mese successivo"
                        className={`p-2 rounded-full border transition-colors ${
                          canGoNextMonth
                            ? "bg-white border-[#ebdccf] text-[#2b2523] hover:bg-[#f4ebe1]"
                            : "bg-stone-100 border-stone-200 text-stone-300 cursor-not-allowed"
                        }`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Weekday Names Header */}
                  <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[#8a7b70] border-b border-[#ebdccf] pb-2">
                    {WEEKDAY_NAMES.map((w, idx) => (
                      <div key={idx} className={idx >= 5 ? "text-stone-400" : ""}>
                        {w}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Days Grid */}
                  <div className="grid grid-cols-7 gap-1.5 text-center">
                    {/* Blank cells before 1st day of month */}
                    {Array.from({ length: firstDayIndex }).map((_, idx) => (
                      <div key={`empty-${idx}`} className="h-10 sm:h-11" />
                    ))}

                    {/* Day numbers */}
                    {Array.from({ length: daysInMonth }).map((_, idx) => {
                      const dayNumber = idx + 1;
                      const info = getDayInfo(dayNumber);

                      if (info.isPast) {
                        return (
                          <div
                            key={dayNumber}
                            className="h-10 sm:h-11 flex items-center justify-center text-xs text-stone-300 cursor-not-allowed rounded-xl"
                          >
                            {dayNumber}
                          </div>
                        );
                      }

                      if (info.isWeekend) {
                        return (
                          <div
                            key={dayNumber}
                            title="Salone chiuso nel weekend"
                            className="h-10 sm:h-11 flex flex-col items-center justify-center text-xs text-stone-400/80 bg-stone-100/50 rounded-xl cursor-not-allowed relative"
                          >
                            <span>{dayNumber}</span>
                            <span className="text-[9px] text-stone-400 scale-90">chiuso</span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={dayNumber}
                          type="button"
                          onClick={() => {
                            setSelectedDate(info.date);
                            setSelectedSlot(""); // reset slot on day change
                          }}
                          className={`h-10 sm:h-11 rounded-xl text-xs sm:text-sm font-medium transition-all flex flex-col items-center justify-center relative cursor-pointer ${
                            info.isSelected
                              ? "bg-[#2b2523] text-white font-bold shadow-md ring-2 ring-[#9c7545]"
                              : "bg-white hover:bg-[#f7efe6] text-[#2b2523] border border-[#ebdccf] hover:border-[#b38b59]"
                          }`}
                        >
                          <span>{dayNumber}</span>
                          {info.isToday && !info.isSelected && (
                            <span className="w-1 h-1 rounded-full bg-[#9c7545] absolute bottom-1" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="pt-2 flex items-center justify-between text-[11px] text-[#7a6d64] border-t border-[#ebdccf]/70">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#2b2523]" />
                      <span>Data Selezionata</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#ebdccf]" />
                      <span>Giorni Lavorativi</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-stone-200" />
                      <span>Sabato/Domenica (Chiuso)</span>
                    </div>
                  </div>
                </div>

                {/* TIME SLOTS COLUMN */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="bg-[#faf8f5] p-5 sm:p-6 rounded-3xl border border-[#ebdccf] space-y-4">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#9c7545] font-semibold">
                        Orario Salone del giorno
                      </span>
                      <h3 className="font-serif text-lg text-[#2b2523] font-semibold mt-0.5">
                        {formattedSelectedDate}
                      </h3>
                      <p className="text-xs text-[#73655c] mt-0.5">
                        {selectedDate && (selectedDate.getDay() === 1 || selectedDate.getDay() === 3 || selectedDate.getDay() === 5)
                          ? "Orario Continuato: 10:30 – 19:30"
                          : "Mattina: 09:00 – 13:00 • Pomeriggio: 15:30 – 19:30"}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-xs font-semibold text-[#2b2523]">
                        Seleziona l&apos;orario che preferisci:
                      </label>

                      {/* Slots Grid */}
                      <div className="grid grid-cols-2 gap-2">
                        {availableSlots.map((slot) => {
                          const isPicked = selectedSlot === slot.time;
                          return (
                            <button
                              key={slot.time}
                              type="button"
                              onClick={() => setSelectedSlot(slot.time)}
                              className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                isPicked
                                  ? "bg-[#2b2523] text-white shadow-sm ring-2 ring-[#9c7545]"
                                  : "bg-white hover:bg-[#faf4ee] text-[#2b2523] border border-[#ebdccf] hover:border-[#b38b59]"
                              }`}
                            >
                              <Clock className={`w-3.5 h-3.5 ${isPicked ? "text-[#e0c4a4]" : "text-[#9c7545]"}`} />
                              <span>{slot.time}</span>
                            </button>
                          );
                        })}
                      </div>

                      {!selectedSlot && (
                        <p className="text-[11px] text-[#9c7545] italic">
                          Tocca uno degli orari sopra per indicare la tua preferenza.
                        </p>
                      )}
                    </div>

                    {/* Alternative / Reserve Slot Choice */}
                    <div className="pt-4 border-t border-[#ebdccf] space-y-2">
                      <label className="block text-xs font-semibold text-[#2b2523]">
                        Se questo orario fosse già occupato, hai un&apos;alternativa?
                      </label>
                      <select
                        value={selectedAlternative}
                        onChange={(e) => setSelectedAlternative(e.target.value)}
                        className="w-full py-2 px-3 text-xs rounded-xl bg-white border border-[#ebdccf] text-[#2b2523] focus:outline-none focus:ring-1 focus:ring-[#9c7545]"
                      >
                        {ALTERNATIVE_CHIPS.map((chip, idx) => (
                          <option key={idx} value={chip}>
                            {chip}
                          </option>
                        ))}
                        <option value="Altra preferenza...">Altra preferenza personalizzata...</option>
                      </select>

                      {selectedAlternative === "Altra preferenza..." && (
                        <input
                          type="text"
                          value={customAlternative}
                          onChange={(e) => setCustomAlternative(e.target.value)}
                          placeholder="es. Va bene anche giovedì mattina, o dopo le 18"
                          className="w-full mt-2 py-2 px-3 text-xs rounded-xl bg-white border border-[#ebdccf] text-[#2b2523] focus:outline-none focus:ring-1 focus:ring-[#9c7545]"
                        />
                      )}
                    </div>

                    {/* Reassurance Alert */}
                    <div className="p-3 rounded-xl bg-[#faf3eb] border border-[#ecdccf] text-[11px] text-[#736357] flex items-start gap-2">
                      <Info className="w-4 h-4 text-[#9c7545] shrink-0 mt-0.5" />
                      <span>
                        L&apos;estetista verificherà l&apos;agenda cartacea e ti confermerà l&apos;orario via WhatsApp entro breve tempo per evitare qualsiasi sovrapposizione.
                      </span>
                    </div>
                  </div>

                  {/* Navigation buttons */}
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="px-4 py-2.5 text-xs font-semibold text-[#73655c] hover:text-[#2b2523] flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Indietro</span>
                    </button>

                    <button
                      type="button"
                      disabled={!selectedDate || !selectedSlot}
                      onClick={() => setCurrentStep(3)}
                      className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all shadow-md ${
                        selectedDate && selectedSlot
                          ? "bg-[#2b2523] hover:bg-[#433834] text-white hover:shadow-lg cursor-pointer"
                          : "bg-stone-200 text-stone-400 cursor-not-allowed shadow-none"
                      }`}
                    >
                      <span>Continua: I Tuoi Dati</span>
                      <ArrowRight className="w-4 h-4 text-[#e0c4a4]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 3: DATI CLIENTE & NOTE */}
          {/* ======================================================== */}
          {currentStep === 3 && !isSubmitted && (
            <div className="space-y-8 relative z-10 max-w-2xl mx-auto">
              <div className="border-b border-[#f2e7dc] pb-5">
                <h2 className="font-serif text-2xl sm:text-3xl text-[#2b2523]">
                  3. I Tuoi Recapiti per la Conferma
                </h2>
                <p className="text-xs sm:text-sm text-[#73655c] mt-1">
                  I tuoi dati servono esclusivamente all&apos;estetista per confermarti l&apos;appuntamento su WhatsApp o telefonicamente.
                </p>
              </div>

              {submissionError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                  <Info className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{submissionError}</span>
                </div>
              )}

              <div className="space-y-4">
                {/* Nome & Cognome */}
                <div>
                  <label className="block text-xs font-semibold text-[#2b2523] mb-1.5">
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

                {/* Telefono Cellulare */}
                <div>
                  <label className="block text-xs font-semibold text-[#2b2523] mb-1.5">
                    Numero di Telefono Cellulare (per WhatsApp / Chiamata) <span className="text-[#9c7545]">*</span>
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
                  <p className="text-[11px] text-[#8a7a70] mt-1">
                    Riceverai qui la conferma diretta dell&apos;estetista.
                  </p>
                </div>

                {/* Email (opzionale) */}
                <div>
                  <label className="block text-xs font-semibold text-[#2b2523] mb-1.5">
                    Indirizzo Email (facoltativo, per promemoria)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a39488]" />
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="es. laura.rossi@email.it"
                      className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl bg-[#faf8f5] border border-[#ebdccf] focus:outline-none focus:ring-2 focus:ring-[#9c7545]/40 text-[#2b2523]"
                    />
                  </div>
                </div>

                {/* Note particolari */}
                <div>
                  <label className="block text-xs font-semibold text-[#2b2523] mb-1.5">
                    Note o richieste per l&apos;estetista (facoltativo)
                  </label>
                  <textarea
                    rows={3}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder="es. Prima volta a Soleluna, ho semipermanente da rimuovere, pelle sensibile con rossori, preferisco cabina silenziosa..."
                    className="w-full p-3 text-xs sm:text-sm rounded-xl bg-[#faf8f5] border border-[#ebdccf] focus:outline-none focus:ring-2 focus:ring-[#9c7545]/40 text-[#2b2523]"
                  />
                </div>

                {/* Honeypot anti-bot field (hidden from real users) */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none"
                >
                  <label htmlFor="booking-website">Sito web</label>
                  <input
                    id="booking-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypotWebsite}
                    onChange={(e) => setHoneypotWebsite(e.target.value)}
                  />
                </div>

                {/* Privacy Consent */}
                <div className="pt-2 flex items-start gap-2.5 text-xs text-[#73655c]">
                  <input
                    type="checkbox"
                    id="privacy-check"
                    checked={privacyAccepted}
                    onChange={(e) => setPrivacyAccepted(e.target.checked)}
                    className="mt-0.5 rounded text-[#9c7545] focus:ring-[#9c7545]"
                  />
                  <label htmlFor="privacy-check" className="cursor-pointer text-[11px] leading-tight">
                    Acconsento al trattamento dei miei dati personali ai sensi del GDPR per la gestione della richiesta di prenotazione da parte di Soleluna S.a.s. (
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
              </div>

              {/* Navigation buttons */}
              <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#f2e7dc]">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="px-4 py-2.5 text-xs font-semibold text-[#73655c] hover:text-[#2b2523] flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Indietro</span>
                </button>

                <button
                  type="button"
                  disabled={!clientName.trim() || !clientPhone.trim() || !privacyAccepted}
                  onClick={() => setCurrentStep(4)}
                  className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-wide transition-all shadow-md ${
                    clientName.trim() && clientPhone.trim() && privacyAccepted
                      ? "bg-[#2b2523] hover:bg-[#433834] text-white hover:shadow-lg cursor-pointer"
                      : "bg-stone-200 text-stone-400 cursor-not-allowed shadow-none"
                  }`}
                >
                  <span>Continua: Riepilogo & Invio</span>
                  <ArrowRight className="w-4 h-4 text-[#e0c4a4]" />
                </button>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* STEP 4: RIEPILOGO & INVIO SCHEDA APPUNTAMENTO */}
          {/* ======================================================== */}
          {currentStep === 4 && !isSubmitted && (
            <div className="space-y-8 relative z-10 max-w-2xl mx-auto">
              <div className="border-b border-[#f2e7dc] pb-5 text-center">
                <span className="text-[11px] uppercase tracking-widest font-semibold text-[#9c7545] bg-[#faf3eb] px-3.5 py-1 rounded-full border border-[#ebdccf]">
                  Ultimo Passaggio
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#2b2523] mt-2">
                  Riepilogo della tua Prenotazione
                </h2>
                <p className="text-xs sm:text-sm text-[#73655c] mt-1">
                  Verifica i dettagli prima di inviare la richiesta all&apos;estetista.
                </p>
              </div>

              {/* Elegant VIP Card Preview */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-[#faf6f1] to-[#f4ebe1] border border-[#e2d0bf] ring-1 ring-[#b38b59]/20 shadow-md space-y-5">
                <div className="flex items-center justify-between border-b border-[#e5d5c5] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#9c7545] to-[#d8b88d] text-white flex items-center justify-center">
                      <SolelunaLogoIcon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-serif font-semibold text-[#2b2523] text-sm">
                        Centro Estetico Soleluna
                      </h4>
                      <p className="text-[11px] text-[#806f63]">San Martino • Ferrara</p>
                    </div>
                  </div>

                  <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100/70 px-2.5 py-1 rounded-full border border-emerald-200">
                    In attesa di conferma
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c7545] font-semibold">
                      Trattamento
                    </span>
                    <p className="font-semibold text-sm text-[#2b2523]">
                      {selectedService ? selectedService.name : "Consulenza da definire"}
                    </p>
                    <p className="text-[#73655c]">
                      Durata: {selectedService ? selectedService.duration : "Circa 60 min"}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c7545] font-semibold">
                      Data & Orario Richiesto
                    </span>
                    <p className="font-semibold text-sm text-[#2b2523]">
                      {formattedSelectedDate}
                    </p>
                    <p className="text-[#73655c] flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-[#9c7545]" />
                      <span>Ore {selectedSlot} (sessione 1h)</span>
                    </p>
                  </div>

                  <div className="space-y-1 sm:col-span-2 pt-2 border-t border-[#ebdccf]">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c7545] font-semibold">
                      Alternativa Indicata
                    </span>
                    <p className="text-[#2b2523] font-medium">
                      {selectedAlternative === "Altra preferenza..."
                        ? customAlternative || "Flessibile"
                        : selectedAlternative}
                    </p>
                  </div>

                  <div className="space-y-1 sm:col-span-2 pt-2 border-t border-[#ebdccf]">
                    <span className="text-[10px] uppercase tracking-wider text-[#9c7545] font-semibold">
                      Cliente & Contatti
                    </span>
                    <p className="font-semibold text-[#2b2523]">
                      {clientName} • {clientPhone}
                    </p>
                    {clientEmail && <p className="text-[#73655c]">{clientEmail}</p>}
                    {clientNotes && (
                      <p className="text-[#73655c] italic mt-1 bg-white/70 p-2.5 rounded-xl border border-[#ebdccf]">
                        &quot;{clientNotes}&quot;
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {submissionError && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-900 text-xs space-y-3">
                  <div className="flex items-start gap-2">
                    <Info className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span>{submissionError}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`https://wa.me/${SALON_INFO.whatsappNumber}?text=${encodeURIComponent(generateWhatsAppMessage())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#128C7E] text-white font-semibold hover:bg-[#0c6b60] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Invia su WhatsApp</span>
                    </a>
                    <a
                      href={`tel:${SALON_INFO.phone.replace(/\s+/g, "")}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-red-200 text-[#2b2523] font-semibold hover:bg-red-100/50 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#9c7545]" />
                      <span>Chiama {SALON_INFO.phone}</span>
                    </a>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSubmitBooking}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 rounded-full bg-[#2b2523] hover:bg-[#433834] disabled:opacity-60 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin text-[#e0c4a4]" />
                      <span>Invio richiesta in corso...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#e0c4a4]" />
                      <span>Invia Richiesta di Appuntamento</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-center text-[#73655c]">
                  Riceveremo subito la tua richiesta in salone e ti risponderemo su WhatsApp o telefonicamente per confermare l&apos;orario.
                </p>
              </div>

              {/* Back button */}
              <div className="pt-4 flex justify-start">
                <button
                  type="button"
                  onClick={() => setCurrentStep(3)}
                  className="px-4 py-2 text-xs font-semibold text-[#73655c] hover:text-[#2b2523] flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Modifica Dati</span>
                </button>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* SUCCESS SCREEN */}
          {/* ======================================================== */}
          {isSubmitted && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="py-6 sm:py-10 max-w-xl mx-auto text-center space-y-6 relative z-10"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-100 border-2 border-emerald-300 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-9 h-9 sm:w-11 sm:h-11" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-widest text-[#9c7545] bg-[#faf3eb] px-3.5 py-1 rounded-full border border-[#ebdccf]">
                  Richiesta Inviata con Successo
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#2b2523] pt-1">
                  Grazie, {clientName}!
                </h2>
                <p className="text-sm sm:text-base text-[#61554c] leading-relaxed max-w-lg mx-auto">
                  La tua richiesta di prenotazione è stata registrata. L&apos;estetista verificherà
                  l&apos;agenda del salone e ti ricontatterà al <strong>{clientPhone}</strong> entro brevissimo tempo per darti la conferma definitiva.
                </p>
              </div>

              {/* Summary Voucher */}
              <div className="p-5 rounded-2xl bg-[#faf6f1] border border-[#e2d0bf] text-left text-xs space-y-2 max-w-md mx-auto">
                <div className="flex justify-between border-b border-[#ebdccf] pb-2 font-medium">
                  <span className="text-[#7a6d64]">Trattamento:</span>
                  <span className="text-[#2b2523] font-semibold">
                    {selectedService ? selectedService.name : "Consulenza"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#ebdccf] pb-2 font-medium">
                  <span className="text-[#7a6d64]">Data e Orario Desiderato:</span>
                  <span className="text-[#2b2523] font-semibold">
                    {formattedSelectedDate} alle ore {selectedSlot}
                  </span>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-[#7a6d64]">Sede:</span>
                  <span className="text-[#2b2523] font-semibold">
                    Via Chiesa 114/A, San Martino (FE)
                  </span>
                </div>
              </div>

              {/* Direct Actions */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href={`https://wa.me/${SALON_INFO.whatsappNumber}?text=${encodeURIComponent(generateWhatsAppMessage())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#128C7E] hover:bg-[#0c6b60] text-white text-xs font-semibold shadow-sm"
                >
                  <MessageCircle className="w-4 h-4 text-white" />
                  <span>Scrivici su WhatsApp (opzionale)</span>
                </a>

                <a
                  href={`tel:${SALON_INFO.phone.replace(/\s+/g, "")}`}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white hover:bg-[#faf4ee] text-[#2b2523] border border-[#d8c5b2] text-xs font-semibold shadow-2xs"
                >
                  <Phone className="w-4 h-4 text-[#9c7545]" />
                  <span>Chiama il Salone</span>
                </a>

                <a
                  href={SALON_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#2b2523] hover:bg-[#433834] text-white text-xs font-semibold shadow-md"
                >
                  <MapPin className="w-4 h-4 text-[#e0c4a4]" />
                  <span>Indicazioni Stradali</span>
                </a>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleResetForm}
                  className="text-xs text-[#9c7545] hover:text-[#2b2523] font-medium underline underline-offset-4"
                >
                  Fissa un altro appuntamento
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* ======================================================== */}
      {/* CATALOG MODAL (to switch treatments anytime) */}
      {/* ======================================================== */}
      {showCatalogModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[28px] max-w-2xl w-full p-6 sm:p-8 max-h-[85vh] flex flex-col shadow-2xl border border-[#ebdccf]">
            <div className="flex items-center justify-between pb-4 border-b border-[#f0e4d7]">
              <div>
                <h3 className="font-serif text-xl sm:text-2xl text-[#2b2523]">
                  Seleziona un Trattamento
                </h3>
                <p className="text-xs text-[#73655c] mt-0.5">
                  Tocca il trattamento desiderato per sceglierlo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCatalogModal(false)}
                className="p-2 rounded-full hover:bg-stone-100 text-[#7a6d64]"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cerca trattamento..."
                className="w-full px-4 py-2 text-xs sm:text-sm rounded-full bg-[#faf8f5] border border-[#ebdccf] focus:outline-none focus:ring-1 focus:ring-[#9c7545]"
              />

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
                      activeCategory === cat.id
                        ? "bg-[#2b2523] text-white"
                        : "bg-[#f4ebe1] text-[#6b5d53]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {filteredServices.map((srv) => (
                <div
                  key={srv.id}
                  onClick={() => {
                    setSelectedService(srv);
                    setShowCatalogModal(false);
                  }}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    selectedService?.id === srv.id
                      ? "bg-[#faf4ee] border-[#b38b59] ring-1 ring-[#b38b59]"
                      : "bg-[#faf8f5] hover:bg-white border-[#ebdccf]"
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-semibold text-[#9c7545]">
                      {srv.category}
                    </span>
                    <h5 className="font-serif text-sm font-semibold text-[#2b2523]">
                      {srv.name}
                    </h5>
                    <p className="text-[11px] text-[#7a6d64] line-clamp-1">{srv.description}</p>
                  </div>

                  <span className="text-xs text-[#9c7545] font-semibold whitespace-nowrap">
                    {srv.duration}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#f0e4d7] flex justify-end">
              <button
                type="button"
                onClick={() => setShowCatalogModal(false)}
                className="px-5 py-2 rounded-full bg-[#2b2523] text-white text-xs font-semibold"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
