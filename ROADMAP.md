# Roadmap Pre-Lancio e Sviluppi Futuri — Soleluna

Elenco dei punti rimanenti prima della messa online definitiva e delle migliorie pianificate per le fasi successive.

---

## 1. Priorità Pre-Lancio (Sicurezza & Configurazione)

- [x] **Rimuovere `GET /api/bookings` (`src/app/api/bookings/route.ts`)**
  - Rimosso l'endpoint `GET` non autenticato. Lo schema Prisma rimane dormiente nel progetto per eventuali esigenze future, senza esporre dati.
- [x] **Protezione anti-spam su `POST /api/bookings`**
  - Implementati campo *honeypot* invisibile, controllo sul tempo minimo di compilazione (*time trap* ≥ 2,5s) e *rate limiting* lato server per IP (max 5 richieste ogni 15 minuti).
  - *(Opzionale futuro)*: aggiungere validazione contenuto/link o Cloudflare Turnstile solo se dovesse comparire spam mirato post-lancio.
- [ ] **Verifica contatti e variabili d'ambiente in produzione**
  - Assicurarsi che nel server/hosting di produzione siano configurate tutte le variabili presenti in `.env.example`:
    - `NEXT_PUBLIC_WHATSAPP_NUMBER`
    - `NEXT_PUBLIC_SALON_PHONE`
    - `NEXT_PUBLIC_SALON_EMAIL`
    - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `BOOKING_NOTIFY_EMAIL`
  - Verificare con la titolare il listino trattamenti, le durate, gli orari e l'eventuale visualizzazione dei prezzi in `src/data/salon.ts`.

---

## 2. Dominio & SEO

- [ ] **Allineare URL canonico al dominio definitivo (`src/app/layout.tsx`)**
  - Verificare `openGraph.url` e JSON-LD `url` (attualmente `https://centroesteticosoleluna.it`) rispetto al dominio acquistato.
- [ ] **Aggiungere `src/app/robots.ts` e `src/app/sitemap.ts`**
  - Generare `robots.txt` e `sitemap.xml` includendo `/`, `/trattamenti`, `/prenota` e `/privacy` per facilitare l'indicizzazione su Google.
- [ ] **Collegare Google Search Console & verificare anteprima social**
  - Testare i tag Open Graph dopo il primo deploy con HTTPS attivo.

---

## 3. Pulizia Tecnica & Evoluzioni Future

- [ ] **Pulizia ESLint e componenti legacy**
  - Risolvere gli errori/warning preesistenti di `npm run lint` (`react-hooks/set-state-in-effect` / `prefer-const` e import inutilizzati) in `PrenotaContent.tsx`, `BookingFormSection.tsx`, `LocationSection.tsx`, `SalonStatusBadge.tsx` e negli altri componenti.
  - Valutare la rimozione di `src/components/BookingFormSection.tsx` se sostituito definitivamente dalla pagina dedicata `/prenota`.
- [ ] **Database & Pannello Admin (fase successiva, se richiesto)**
  - Attivare PostgreSQL (`DATABASE_URL`), eseguire `npx prisma db push` / migrazioni e realizzare una dashboard `/admin` autenticata (usando il modello `AdminUser` già presente in `prisma/schema.prisma`) per visualizzare e gestire gli stati `PENDING / CONFIRMED / DECLINED`.
- [ ] **Email automatica di riepilogo alla cliente (opzionale)**
  - Se si passerà a un dominio verificato (es. con SPF/DKIM o servizio API come Resend), inviare anche una mail di cortesia automatica all'indirizzo lasciato dalla cliente.
