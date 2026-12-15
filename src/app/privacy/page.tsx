import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SALON_INFO } from "@/data/salon";
import { ArrowLeft, ShieldCheck, Calendar } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy & Cookie Policy | Centro Estetico Soleluna",
  description:
    "Informativa sul trattamento dei dati personali e sull'assenza di cookie di profilazione per il sito del Centro Estetico Soleluna S.a.s. a San Martino, Ferrara.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5]">
      <Header />

      <main className="flex-1 py-12 sm:py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#73655c] hover:text-[#2b2523] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Torna alla Home</span>
            </Link>

            <Link
              href="/prenota"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2b2523] hover:bg-[#433834] text-white text-xs font-semibold transition-colors"
            >
              <Calendar className="w-3.5 h-3.5 text-[#e0c4a4]" />
              <span>Prenota Online</span>
            </Link>
          </div>

          <article className="bg-white rounded-3xl p-6 sm:p-10 md:p-12 card-luxury space-y-8">
            <header className="space-y-3 border-b border-[#f0e4d7] pb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#f4ebe1] border border-[#e2d0bf] text-[11px] font-semibold uppercase tracking-widest text-[#9c7545]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Informativa GDPR</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#2b2523] font-semibold">
                Privacy &amp; Cookie Policy
              </h1>
              <p className="text-xs sm:text-sm text-[#73655c]">
                Informativa sul trattamento dei dati personali ai sensi dell&apos;art. 13 del Regolamento (UE) 2016/679 (GDPR).
              </p>
            </header>

            <section className="space-y-2.5 text-sm text-[#4a403a] leading-relaxed">
              <h2 className="font-serif text-xl text-[#2b2523] font-semibold">
                1. Titolare del trattamento
              </h2>
              <p>
                Il Titolare del trattamento dei dati è <strong>{SALON_INFO.companyName}</strong> (insegna{" "}
                <strong>{SALON_INFO.name}</strong>), con sede operativa in{" "}
                <strong>{SALON_INFO.address.full}</strong>, P.IVA / C.F.{" "}
                <strong>{SALON_INFO.piva}</strong>, REA FE - 181450.
              </p>
              <p>
                Contatti del Titolare: Email{" "}
                <a href={`mailto:${SALON_INFO.email}`} className="text-[#9c7545] underline underline-offset-2">
                  {SALON_INFO.email}
                </a>{" "}
                • PEC: <span className="font-medium">soleluna-sas@legalmail.it</span> • Telefono:{" "}
                <a href={`tel:${SALON_INFO.phone.replace(/\s+/g, "")}`} className="text-[#9c7545] underline underline-offset-2">
                  {SALON_INFO.phone}
                </a>
                .
              </p>
            </section>

            <section className="space-y-2.5 text-sm text-[#4a403a] leading-relaxed">
              <h2 className="font-serif text-xl text-[#2b2523] font-semibold">
                2. Tipologia di dati raccolti e finalità
              </h2>
              <p>
                Attraverso il modulo di richiesta appuntamento nella pagina{" "}
                <Link href="/prenota" className="text-[#9c7545] underline underline-offset-2">
                  Prenota Online
                </Link>{" "}
                raccogliamo esclusivamente i dati necessari a verificare la disponibilità in agenda e ricontattarti:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Dati obbligatori:</strong> nome e cognome, numero di telefono cellulare, trattamento richiesto, data e fascia oraria preferita.
                </li>
                <li>
                  <strong>Dati facoltativi:</strong> indirizzo email ed eventuali note o preferenze utili all&apos;estetista per preparare la seduta.
                </li>
              </ul>
              <p>
                I dati vengono utilizzati esclusivamente per gestire la tua richiesta di appuntamento e risponderti tramite WhatsApp, telefono o email. Non vengono utilizzati per invio di newsletter commerciali né ceduti a terzi per finalità di marketing.
              </p>
            </section>

            <section className="space-y-2.5 text-sm text-[#4a403a] leading-relaxed">
              <h2 className="font-serif text-xl text-[#2b2523] font-semibold">
                3. Base giuridica e modalità di conservazione
              </h2>
              <p>
                Il trattamento si fonda sull&apos;esecuzione di misure precontrattuali adottate su tua richiesta (art. 6, par. 1, lett. b GDPR) e sul consenso espresso tramite l&apos;apposita casella prima dell&apos;invio del modulo.
              </p>
              <p>
                Le richieste inviate vengono recapitate via email interna al personale del salone per la gestione dell&apos;appuntamento in agenda e conservate per il tempo strettamente necessario a organizzare la seduta e gli eventuali adempimenti di legge.
              </p>
            </section>

            <section className="space-y-2.5 text-sm text-[#4a403a] leading-relaxed">
              <h2 className="font-serif text-xl text-[#2b2523] font-semibold">
                4. Servizi di terze parti e contatto diretto
              </h2>
              <p>
                Se scegli volontariamente di contattare il salone tramite i pulsanti <strong>WhatsApp</strong>,{" "}
                <strong>Telefono</strong> o di aprire la mappa interattiva di <strong>Google Maps</strong>, l&apos;interazione avviene direttamente verso i rispettivi servizi esterni secondo le loro informative privacy.
              </p>
            </section>

            <section className="space-y-2.5 text-sm text-[#4a403a] leading-relaxed">
              <h2 className="font-serif text-xl text-[#2b2523] font-semibold">
                5. Cookie Policy
              </h2>
              <p>
                Questo sito <strong>non utilizza cookie di profilazione, tracciamento pubblicitario o analytics di terze parti</strong>. Possono essere utilizzati esclusivamente strumenti tecnici strettamente necessari al normale funzionamento e alla sicurezza della navigazione.
              </p>
            </section>

            <section className="space-y-2.5 text-sm text-[#4a403a] leading-relaxed">
              <h2 className="font-serif text-xl text-[#2b2523] font-semibold">
                6. Diritti dell&apos;interessato
              </h2>
              <p>
                In qualsiasi momento puoi chiedere al Titolare l&apos;accesso ai tuoi dati personali, la rettifica, la cancellazione, la limitazione del trattamento o l&apos;opposizione allo stesso (artt. 15–22 GDPR) scrivendo a{" "}
                <a href={`mailto:${SALON_INFO.email}`} className="text-[#9c7545] underline underline-offset-2">
                  {SALON_INFO.email}
                </a>{" "}
                o alla PEC <span className="font-medium">soleluna-sas@legalmail.it</span>. Hai inoltre il diritto di proporre reclamo al Garante per la protezione dei dati personali.
              </p>
            </section>
          </article>
        </div>
      </main>

      <Footer />
    </div>
  );
}
