const WHATSAPP_NUMBER = "23059254213";
const WHATSAPP_MESSAGE =
  "Hello, I tried the VizitDoc demo and I'd like to use it in my practice.";

/** Opens a chat in WhatsApp with the message already typed. */
export const WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
