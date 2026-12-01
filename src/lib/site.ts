// Shared public contact links.
/** WhatsApp number exactly as given by the client. */
export const UNIFIED_PHONE = "920022287";
export const WHATSAPP_PHONE = UNIFIED_PHONE;

/** Only local Saudi mobile numbers need a country-code conversion. */
export const toIntl = (phone: string) => phone.replace(/^0(?=5\d{8}$)/, "966");

/** WhatsApp link with an optional prefilled message; without one the `text` parameter stays empty. */
export const whatsappUrl = (message?: string, phone = WHATSAPP_PHONE) =>
  `https://api.whatsapp.com/send/?phone=${phone}&text${message?.trim() ? `=${encodeURIComponent(message.trim())}` : ""}&type=phone_number&app_absent=0`;
