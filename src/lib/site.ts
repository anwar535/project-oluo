// Shared public contact links.
/** WhatsApp number exactly as given by the client. */
export const WHATSAPP_PHONE = "920022287";

/** WhatsApp link with an optional prefilled message; without one the `text` parameter stays empty. */
export const whatsappUrl = (message?: string) =>
  `https://api.whatsapp.com/send/?phone=${WHATSAPP_PHONE}&text${message?.trim() ? `=${encodeURIComponent(message.trim())}` : ""}&type=phone_number&app_absent=0`;
