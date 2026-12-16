# Roadmap Pre-Lancio e Sviluppi Futuri — Soleluna

Elenco dei punti completati e di quelli rimanenti prima della messa online definitiva sul dominio ufficiale.

---

## 1. Configurazione Online (Netlify & Sanity)

- [x] **Rimuovere `GET /api/bookings` (`src/app/api/bookings/route.ts`)**
  - Rimosso l'endpoint `GET` non autenticato. Lo schema Prisma rimane dormiente nel progetto per eventuali esigenze future, senza esporre dati.
- [x] **Protezione anti-spam su `POST /api/bookings`**
  - Implementati campo *honeypot* invisibile, controllo sul tempo minimo di compilazione (*time trap* ≥ 2,5s) e *rate limiting* lato server per IP (max 5 richieste ogni 15 minuti).
- [x] **Gestione autonoma catalogo trattamenti e prodotti (Sanity CMS Free)**
  - Integrato **Sanity Studio** su `/studio` con schemi in italiano per **Trattamenti in Salone** e **Vetrina Prodotti**, webhook di aggiornamento su `/api/sanity/revalidate` e fallback automatico al catalogo statico.
- [ ] **Impostare variabili d'ambiente in produzione su Netlify** *(e lanciare `Clear cache and deploy`)*:
  - `NEXT_PUBLIC_SITE_URL` (prima `https://soleluna-website.netlify.app`, poi il dominio `.it` definitivo)
  - `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_SALON_PHONE`, `NEXT_PUBLIC_SALON_EMAIL`
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `BOOKING_NOTIFY_EMAIL`
  - `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_REVALIDATE_SECRET`
- [ ] **Completare configurazione Sanity per produzione (`sanity.io/manage`)**:
  - Importare i trattamenti e prodotti iniziali con `scripts/seed-sanity.mjs` e poi sostituirli con listino e foto reali della titolare.
  - Verificare che il dataset `production` sia impostato su **Public** (necessario per il piano Free dopo i 30 giorni di trial).
  - Aggiungere l'URL pubblico (`https://soleluna-website.netlify.app` e poi il dominio definitivo) tra le **CORS origins** con **Allow credentials** spuntato.
  - Creare il **Webhook** verso `https://<tuo-dominio>/api/sanity/revalidate?secret=<SANITY_REVALIDATE_SECRET>` su `Create / Update / Delete` per `_type == "treatment" || _type == "product"`.
  - Invitare l'email personale dell'estetista nella sezione **Members**.

---

## 2. Contenuti Reali, Dati Legali & Foto

- [ ] **Controllo dati aziendali e orari con la titolare**
  - Verificare P.IVA, REA e PEC in `src/components/Footer.tsx` e `src/app/privacy/page.tsx`.
  - Verificare gli orari ufficiali del salone in `src/data/salon.ts` e le fasce prenotabili in `src/app/prenota/PrenotaContent.tsx`.
- [ ] **Sostituire foto stock con foto reali del salone**
  - Aggiornare le immagini di `src/components/AboutSection.tsx` e `src/components/AtmosphereSection.tsx` (oggi ancora su `images.unsplash.com`) con foto reali delle cabine e degli ambienti.

---

## 3. Dominio & Indicizzazione Google (SEO)

- [x] **Aggiungere `src/app/robots.ts` e `src/app/sitemap.ts`**
  - Generati `robots.txt` (indicizza il sito ed esclude `/studio` e `/api/`) e `sitemap.xml` per `/`, `/trattamenti`, `/prodotti`, `/prenota` e `/privacy`, collegati a `NEXT_PUBLIC_SITE_URL` (e `src/app/layout.tsx`).
- [ ] **Acquistare e collegare il dominio `.it` su Netlify**
  - Configurare DNS + HTTPS su Netlify e aggiornare `NEXT_PUBLIC_SITE_URL` al dominio definitivo.
- [ ] **Google Search Console & Scheda Google Maps**
  - Verificare il sito su Google Search Console dopo il collegamento del dominio definitivo, inviare `sitemap.xml`, testare l'anteprima Open Graph e inserire il link del sito nella scheda Google Business Profile di Soleluna.

---

## 4. Pulizia Tecnica & Evoluzioni Future (Opzionale)

- [ ] **Pulizia ESLint e componenti legacy**
  - Risolvere gli errori/warning preesistenti di `npm run lint` (`react-hooks/set-state-in-effect` / `prefer-const` e import inutilizzati) in `PrenotaContent.tsx`, `BookingFormSection.tsx`, `LocationSection.tsx`, `SalonStatusBadge.tsx`, `ServicesSection.tsx`, ecc.
  - Valutare la rimozione di `src/components/BookingFormSection.tsx` se sostituito definitivamente dalla pagina dedicata `/prenota`.
- [ ] **Email automatica di riepilogo alla cliente (opzionale)**
  - Se si passerà a un dominio verificato (es. con SPF/DKIM o servizio API come Resend), inviare anche una mail di cortesia automatica all'indirizzo lasciato dalla cliente.
