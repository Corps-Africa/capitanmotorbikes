import { Phone } from "lucide-react";
import { telLink, whatsappLink } from "@/lib/format";
import { WhatsAppIcon } from "./icons";

/**
 * Phones: sticky Call / WhatsApp bar along the bottom.
 * Larger screens: a round floating WhatsApp button.
 */
export function ContactBar({
  phone,
  whatsapp,
  message,
  label = "WhatsApp us",
  zClass = "z-40",
}: {
  phone: string;
  whatsapp: string;
  message: string;
  label?: string;
  zClass?: string;
}) {
  const wa = whatsappLink(whatsapp, message);
  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 ${zClass} flex gap-2.5 border-t border-[#bdbdbd] bg-white px-4 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] md:hidden`}
      >
        {phone && (
          <a href={telLink(phone)} className="btn-outline min-h-12 flex-1">
            <Phone className="size-4" /> Call
          </a>
        )}
        <a href={wa} className="btn-dark min-h-12 flex-[2]">
          <WhatsAppIcon className="size-4" /> {label}
        </a>
      </div>
      <a
        href={wa}
        aria-label="Chat with Capitan Motorbikes on WhatsApp"
        className={`fixed right-6 bottom-6 ${zClass} hidden size-15 items-center justify-center rounded-full border-[3px] border-white bg-ink text-white shadow-[0_4px_14px_rgba(0,0,0,0.25)] hover:bg-black md:flex`}
      >
        <WhatsAppIcon className="size-7" />
      </a>
    </>
  );
}
