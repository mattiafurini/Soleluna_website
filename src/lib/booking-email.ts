import nodemailer from "nodemailer";

export interface BookingEmailPayload {
  name: string;
  phone: string;
  email?: string;
  service: string;
  duration?: string;
  formattedDate: string;
  slot: string;
  alternative?: string;
  notes?: string;
  bookingId?: string;
}

export interface SendBookingEmailResult {
  sent: boolean;
  configured: boolean;
  reason?: string;
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const portRaw = process.env.SMTP_PORT?.trim();
  const port = portRaw ? Number(portRaw) : 465;
  const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
  const secure = secureEnv ? secureEnv === "true" : port === 465;
  const notifyTo =
    process.env.BOOKING_NOTIFY_EMAIL?.trim() ||
    process.env.NEXT_PUBLIC_SALON_EMAIL?.trim() ||
    user;
  const from = process.env.SMTP_FROM?.trim() || (user ? `Soleluna Prenotazioni <${user}>` : "");

  return { host, port, secure, user, pass, notifyTo, from };
}

export function isSmtpConfigured(): boolean {
  const { host, user, pass, notifyTo, port } = getSmtpConfig();
  return Boolean(host && user && pass && notifyTo && Number.isFinite(port) && port > 0);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function normalizeItalianPhoneForWhatsApp(phone: string): string | null {
  let digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) {
    digits = digits.slice(1);
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  digits = digits.replace(/\D/g, "");
  if (digits.length < 8) return null;

  // Se e un numero italiano locale senza prefisso internazionale (es. 340... o 0532...)
  if (!digits.startsWith("39") && digits.length <= 10) {
    digits = `39${digits}`;
  }

  return digits;
}

export async function sendBookingNotificationEmail(
  payload: BookingEmailPayload
): Promise<SendBookingEmailResult> {
  const config = getSmtpConfig();

  if (!config.host || !config.user || !config.pass || !config.notifyTo || !Number.isFinite(config.port)) {
    return {
      sent: false,
      configured: false,
      reason: "Variabili SMTP non ancora configurate.",
    };
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const cleanPhoneHref = payload.phone.replace(/[^\d+]/g, "");
  const waPhone = normalizeItalianPhoneForWhatsApp(payload.phone);
  const firstName = payload.name.trim().split(/\s+/)[0] || payload.name.trim();
  const waConfirmMessage = `Ciao ${firstName}! ✨ Ti scriviamo dal Centro Estetico Soleluna per confermarti il tuo appuntamento per "${payload.service}" (${payload.formattedDate} alle ore ${payload.slot}). Ti aspettiamo in Via Chiesa 114/A a San Martino!`;
  const waUrl = waPhone
    ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waConfirmMessage)}`
    : null;

  const subject = sanitizeHeaderValue(
    `✨ Nuova Prenotazione: ${payload.name} — ${payload.service} (${payload.formattedDate}, ${payload.slot})`
  );

  const replyTo =
    payload.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())
      ? sanitizeHeaderValue(payload.email)
      : undefined;

  const textLines = [
    "NUOVA RICHIESTA DI APPUNTAMENTO — CENTRO ESTETICO SOLELUNA",
    "==========================================================",
    `Cliente: ${payload.name}`,
    `Telefono: ${payload.phone}`,
    ...(payload.email ? [`Email: ${payload.email}`] : []),
    `Trattamento: ${payload.service}${payload.duration ? ` (${payload.duration})` : ""}`,
    `Data richiesta: ${payload.formattedDate}`,
    `Orario preferito: ${payload.slot}`,
    ...(payload.alternative ? [`Alternativa indicata: ${payload.alternative}`] : []),
    ...(payload.notes ? [`Note cliente: ${payload.notes}`] : []),
    ...(payload.bookingId ? [`ID richiesta: ${payload.bookingId}`] : []),
    "",
    ...(waUrl ? [`Rispondi su WhatsApp: ${waUrl}`] : []),
  ];

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background-color: #faf8f5; padding: 24px; color: #2b2523;">
    <div style="max-width: 580px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e6d7c7; border-radius: 20px; overflow: hidden;">
      <div style="background-color: #2b2523; padding: 22px 26px; color: #ffffff;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 1.8px; text-transform: uppercase; color: #e0c4a4; font-weight: 600;">
          Centro Estetico Soleluna
        </p>
        <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 600; color: #ffffff;">
          Nuova Richiesta di Appuntamento
        </h1>
      </div>

      <div style="padding: 24px 26px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #7a6d64; width: 145px; vertical-align: top;">Cliente</td>
            <td style="padding: 8px 0; font-weight: 600; color: #2b2523;">${escapeHtml(payload.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #7a6d64; border-top: 1px solid #f2e8dd; vertical-align: top;">Telefono</td>
            <td style="padding: 8px 0; font-weight: 600; border-top: 1px solid #f2e8dd;">
              <a href="tel:${escapeHtml(cleanPhoneHref)}" style="color: #2b2523; text-decoration: none;">${escapeHtml(payload.phone)}</a>
            </td>
          </tr>
          ${
            payload.email
              ? `<tr>
            <td style="padding: 8px 0; color: #7a6d64; border-top: 1px solid #f2e8dd; vertical-align: top;">Email</td>
            <td style="padding: 8px 0; border-top: 1px solid #f2e8dd;">
              <a href="mailto:${escapeHtml(payload.email)}" style="color: #9c7545;">${escapeHtml(payload.email)}</a>
            </td>
          </tr>`
              : ""
          }
          <tr>
            <td style="padding: 8px 0; color: #7a6d64; border-top: 1px solid #f2e8dd; vertical-align: top;">Trattamento</td>
            <td style="padding: 8px 0; font-weight: 600; border-top: 1px solid #f2e8dd; color: #2b2523;">
              ${escapeHtml(payload.service)}${payload.duration ? ` <span style="font-weight: 400; color: #7a6d64;">(${escapeHtml(payload.duration)})</span>` : ""}
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #7a6d64; border-top: 1px solid #f2e8dd; vertical-align: top;">Data richiesta</td>
            <td style="padding: 8px 0; font-weight: 600; border-top: 1px solid #f2e8dd; color: #2b2523;">${escapeHtml(payload.formattedDate)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #7a6d64; border-top: 1px solid #f2e8dd; vertical-align: top;">Orario preferito</td>
            <td style="padding: 8px 0; font-weight: 600; border-top: 1px solid #f2e8dd; color: #9c7545;">${escapeHtml(payload.slot)}</td>
          </tr>
          ${
            payload.alternative
              ? `<tr>
            <td style="padding: 8px 0; color: #7a6d64; border-top: 1px solid #f2e8dd; vertical-align: top;">Alternativa</td>
            <td style="padding: 8px 0; border-top: 1px solid #f2e8dd; color: #2b2523;">${escapeHtml(payload.alternative)}</td>
          </tr>`
              : ""
          }
          ${
            payload.notes
              ? `<tr>
            <td style="padding: 8px 0; color: #7a6d64; border-top: 1px solid #f2e8dd; vertical-align: top;">Note cliente</td>
            <td style="padding: 8px 0; border-top: 1px solid #f2e8dd; color: #2b2523; font-style: italic;">"${escapeHtml(payload.notes)}"</td>
          </tr>`
              : ""
          }
        </table>

        <div style="margin-top: 24px; padding-top: 20px; border-top: 1px solid #f2e8dd;">
          ${
            waUrl
              ? `<a href="${waUrl}" style="display: inline-block; background-color: #128C7E; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 22px; border-radius: 999px; margin-right: 10px; margin-bottom: 10px;">
            Rispondi a ${escapeHtml(firstName)} su WhatsApp
          </a>`
              : ""
          }
          ${
            cleanPhoneHref
              ? `<a href="tel:${escapeHtml(cleanPhoneHref)}" style="display: inline-block; background-color: #faf6f1; color: #2b2523; border: 1px solid #d8c5b2; text-decoration: none; font-weight: 600; font-size: 14px; padding: 11px 20px; border-radius: 999px; margin-bottom: 10px;">
            Chiama ${escapeHtml(firstName)}
          </a>`
              : ""
          }
        </div>
      </div>

      <div style="background-color: #faf6f1; padding: 14px 26px; font-size: 12px; color: #806f63; border-top: 1px solid #f2e8dd;">
        Messaggio automatico dal sito web di Soleluna${payload.bookingId ? ` • Rif. ${escapeHtml(payload.bookingId)}` : ""}.
      </div>
    </div>
  </div>`;

  await transporter.sendMail({
    from: config.from,
    to: config.notifyTo,
    replyTo,
    subject,
    text: textLines.join("\n"),
    html,
  });

  return { sent: true, configured: true };
}
