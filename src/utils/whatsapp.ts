export interface ContactWhatsAppPayload {
  senderName: string;
  senderEmail: string;
  company?: string;
  subject: string;
  message: string;
}

/**
 * Normalizes an Indonesian or international phone number into digits-only
 * format expected by WhatsApp (`https://wa.me/<digits>`).
 * Returns an empty string if the input does not contain a valid phone number.
 */
export function normalizeWhatsAppNumber(rawPhone: string | null | undefined): string {
  if (!rawPhone) {
    return '';
  }

  let digits = rawPhone.replace(/\D/g, '');
  if (!digits) {
    return '';
  }

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0')) {
    digits = `62${digits.slice(1)}`;
  }

  if (digits.length < 8 || digits.length > 15) {
    return '';
  }

  return digits;
}

/**
 * Builds a WhatsApp click-to-chat URL (`https://wa.me/...`) with an optional
 * pre-filled message. Returns an empty string if the phone number is invalid.
 */
export function buildWhatsAppUrl(
  rawPhone: string | null | undefined,
  message?: string,
): string {
  const digits = normalizeWhatsAppNumber(rawPhone);
  if (!digits) {
    return '';
  }

  const trimmedMessage = (message || '').trim();
  if (!trimmedMessage) {
    return `https://wa.me/${digits}`;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(trimmedMessage)}`;
}

/**
 * Formats contact form fields into a readable Indonesian WhatsApp message.
 */
export function formatContactFormWhatsAppMessage(payload: ContactWhatsAppPayload): string {
  const lines = [
    'Halo, saya ingin menghubungi Anda melalui website.',
    '',
    `Nama: ${payload.senderName.trim()}`,
    `Email: ${payload.senderEmail.trim()}`,
  ];

  const company = (payload.company || '').trim();
  if (company) {
    lines.push(`Perusahaan/Instansi: ${company}`);
  }

  lines.push(`Topik: ${payload.subject.trim()}`);
  lines.push('');
  lines.push('Pesan:');
  lines.push(payload.message.trim());

  return lines.join('\n');
}
