/* WhatsApp: most shooters would rather message than email. The same number
   as the phone line in the menu and footer. */
export const WHATSAPP_NUMBER = "919661470953";

export function whatsappLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}
