"use client";

import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/contact";
import { WhatsAppIcon } from "@/components/icons/whatsapp";

const SITE = "https://www.chauhansports.com";

/** Corner button on every page. On a product page the message names the page. */
export function WhatsAppFloat() {
  const pathname = usePathname();
  const onProduct = pathname.startsWith("/products/");
  const text = onProduct
    ? `Hello Chauhan Sports, I have a question about this product: ${SITE}${pathname}`
    : "Hello Chauhan Sports, I have a question.";

  return (
    <a
      href={whatsappLink(text)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => track("WhatsApp", { from: onProduct ? "float-product" : "float" })}
      className={cn(
        "fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full",
        "bg-[#25D366] text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)]",
        "transition-transform duration-300 hover:scale-105 focus-visible:scale-105",
        // Product pages on a phone have a sticky Order bar along the bottom.
        onProduct ? "bottom-24 lg:bottom-6 lg:right-6" : "sm:bottom-6 sm:right-6"
      )}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}

/** "Ask on WhatsApp" under a product's Order button, with the product filled in. */
export function AskOnWhatsApp({ name, price, id }: { name: string; price: string; id: string }) {
  const text = `Hello Chauhan Sports, I'd like to ask about ${name} (₹${price}): ${SITE}/products/${id}`;
  return (
    <a
      href={whatsappLink(text)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("WhatsApp", { from: "product" })}
      className="data inline-flex h-12 w-full items-center justify-center gap-3 border border-hair-strong text-ink transition-colors duration-300 hover:border-[#25D366] hover:text-[#25D366]"
    >
      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
      Ask on WhatsApp
    </a>
  );
}
