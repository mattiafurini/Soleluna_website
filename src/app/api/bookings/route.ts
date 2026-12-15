import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSmtpConfigured, sendBookingNotificationEmail } from "@/lib/booking-email";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const BOOKING_RATE_LIMIT = {
  maxRequests: 5,
  windowMs: 15 * 60 * 1000, // 15 minuti
};

const MIN_FORM_FILL_MS = 2500;

function formatItalianDate(date: Date): string {
  const formatted = date.toLocaleDateString("it-IT", {
    timeZone: "Europe/Rome",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`booking:${clientIp}`, BOOKING_RATE_LIMIT);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "Hai inviato troppe richieste in pochi minuti. Attendi qualche istante oppure contattaci direttamente su WhatsApp o telefonicamente.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfterSeconds),
          },
        }
      );
    }

    const body = await request.json();
    const {
      service,
      duration,
      date,
      formattedDate,
      slot,
      alternative,
      clientNotes,
      name,
      phone,
      email,
      notes,
      website,
      elapsedMs,
    } = body;

    // 1. Honeypot invisibile: se compilato, e quasi certamente un bot (risposta neutra senza invio mail)
    if (typeof website === "string" && website.trim().length > 0) {
      console.warn("[ANTISPAM] Richiesta ignorata (honeypot compilato).");
      return NextResponse.json(
        {
          success: true,
          message: "Richiesta ricevuta.",
        },
        { status: 201 }
      );
    }

    // 2. Time trap: blocca invii automatici troppo rapidi o privi di tempo di compilazione
    if (typeof elapsedMs !== "number" || !Number.isFinite(elapsedMs) || elapsedMs < MIN_FORM_FILL_MS) {
      return NextResponse.json(
        {
          error: "Invio troppo rapido. Controlla i dati inseriti e riprova tra qualche secondo.",
        },
        { status: 400 }
      );
    }

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanPhone = typeof phone === "string" ? phone.trim() : "";
    const cleanService = typeof service === "string" ? service.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";

    // Validazione campi essenziali
    if (!cleanName || !cleanPhone || !cleanService) {
      return NextResponse.json(
        { error: "I campi Nome, Telefono e Trattamento sono obbligatori." },
        { status: 400 }
      );
    }

    const parsedDate = date ? new Date(date) : new Date();
    const bookingDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;
    const displayDate =
      typeof formattedDate === "string" && formattedDate.trim()
        ? formattedDate.trim()
        : formatItalianDate(bookingDate);
    const displaySlot = typeof slot === "string" && slot.trim() ? slot.trim() : "orario da concordare";
    const combinedNotes =
      typeof notes === "string" && notes.trim()
        ? notes.trim()
        : [
            typeof clientNotes === "string" && clientNotes.trim() ? `Note: ${clientNotes.trim()}` : "",
            typeof alternative === "string" && alternative.trim()
              ? `Alternativa desiderata: ${alternative.trim()}`
              : "",
          ]
            .filter(Boolean)
            .join(" | ");

    let savedBookingId: string | undefined;

    // 1. Se DATABASE_URL è configurato, salviamo su PostgreSQL
    if (process.env.DATABASE_URL) {
      try {
        const savedBooking = await prisma.bookingRequest.create({
          data: {
            clientName: cleanName,
            clientPhone: cleanPhone,
            clientEmail: cleanEmail || null,
            serviceName: cleanService,
            preferredDate: bookingDate,
            preferredSlot: displaySlot,
            notes: combinedNotes || null,
            status: "PENDING",
          },
        });
        savedBookingId = savedBooking.id;
      } catch (dbError) {
        console.warn("Avviso database (PostgreSQL non raggiungibile o non inizializzato):", dbError);
        // Non blocchiamo la cliente: proseguiamo con l'invio email
      }
    }

    // 2. Invio notifica interna via SMTP (se configurato)
    const smtpConfigured = isSmtpConfigured();
    let emailSent = false;

    if (smtpConfigured) {
      try {
        const emailResult = await sendBookingNotificationEmail({
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail || undefined,
          service: cleanService,
          duration: typeof duration === "string" ? duration.trim() : undefined,
          formattedDate: displayDate,
          slot: displaySlot,
          alternative: typeof alternative === "string" ? alternative.trim() : undefined,
          notes: typeof clientNotes === "string" ? clientNotes.trim() : combinedNotes || undefined,
          bookingId: savedBookingId,
        });
        emailSent = emailResult.sent;
      } catch (emailError) {
        console.error("Errore invio email notifica prenotazione:", emailError);

        if (!savedBookingId) {
          return NextResponse.json(
            {
              error:
                "Impossibile recapitare la richiesta in questo momento. Contattaci direttamente su WhatsApp o telefonicamente.",
            },
            { status: 502 }
          );
        }
      }
    } else {
      console.warn("[SMTP NON CONFIGURATO] Richiesta ricevuta solo in console/DB:", {
        bookingId: savedBookingId,
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail || null,
        service: cleanService,
        date: displayDate,
        slot: displaySlot,
        alternative: alternative || null,
        notes: combinedNotes || null,
      });

      if (process.env.NODE_ENV === "production" && !savedBookingId) {
        return NextResponse.json(
          {
            error:
              "Servizio email non ancora configurato sul server. Contattaci su WhatsApp o telefonicamente.",
          },
          { status: 503 }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        message: "Richiesta inviata con successo. L'estetista ti ricontatterà a breve.",
        bookingId: savedBookingId,
        emailSent,
        smtpConfigured,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Errore elaborazione richiesta booking:", error);
    return NextResponse.json(
      { error: "Si è verificato un errore durante l'invio della richiesta." },
      { status: 500 }
    );
  }
}
