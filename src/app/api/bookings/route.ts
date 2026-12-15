import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isSmtpConfigured, sendBookingNotificationEmail } from "@/lib/booking-email";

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
    } = body;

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

// Endpoint GET per consultare le richieste (predisposto per il pannello Admin)
export async function GET() {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({
        message: "Database non ancora collegato. Imposta DATABASE_URL nel file .env",
        bookings: [],
      });
    }

    const bookings = await prisma.bookingRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    console.error("Errore recupero richieste:", error);
    return NextResponse.json({ error: "Errore recupero richieste" }, { status: 500 });
  }
}
