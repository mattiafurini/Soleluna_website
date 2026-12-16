"use client";

import Link from "next/link";
import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

interface StudioClientProps {
  configured: boolean;
}

export function StudioClient({ configured }: StudioClientProps) {
  if (!configured) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-white rounded-3xl p-8 border border-[#e6d7c7] shadow-sm space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9c7545]">
            Soleluna Studio
          </p>
          <h1 className="font-serif text-2xl text-[#2b2523] font-semibold">
            Collega il tuo progetto Sanity
          </h1>
          <p className="text-sm text-[#594d45] leading-relaxed">
            Il pannello di gestione trattamenti e prodotti è pronto, ma manca ancora l&apos;ID del progetto Sanity in{" "}
            <code className="px-1.5 py-0.5 rounded bg-[#faf3eb] text-xs">.env.local</code>.
          </p>
          <ol className="list-decimal pl-5 text-sm text-[#4a403a] space-y-1.5">
            <li>Crea un progetto gratuito su sanity.io/manage (piano Free).</li>
            <li>
              Imposta <code className="text-xs">NEXT_PUBLIC_SANITY_PROJECT_ID</code> e{" "}
              <code className="text-xs">NEXT_PUBLIC_SANITY_DATASET=&quot;production&quot;</code> in{" "}
              <code className="text-xs">.env.local</code>.
            </li>
            <li>
              Aggiungi l&apos;URL del sito (es. <code className="text-xs">http://localhost:3000</code>) tra le CORS origins su Sanity con credenziali abilitate.
            </li>
            <li>Riavvia il server Next.js e ricarica questa pagina.</li>
          </ol>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center px-5 py-2.5 rounded-full bg-[#2b2523] text-white text-xs font-semibold hover:bg-[#433834]"
            >
              Torna al sito
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <NextStudio config={config} />;
}
