import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { BannerRider } from "@/components/banner-rider";
import { ContactForm } from "@/components/contact-form";
import { FacebookIcon, WhatsAppIcon } from "@/components/icons";
import { MapEmbed } from "@/components/map-embed";
import { getSettings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Call, WhatsApp or visit Capitan Motorbikes in Tamale, Ghana.",
};

export default async function ContactPage() {
  const s = await getSettings();
  const ways = [
    {
      icon: <WhatsAppIcon className="size-6" />,
      t: "WhatsApp",
      v: s.whatsapp || "Chat with us",
      href: whatsappLink(s.whatsapp, "Hi Capitan Motorbikes, "),
    },
    s.phone && { icon: <Phone className="size-6" />, t: "Call", v: s.phone, href: telLink(s.phone) },
    s.phone2 && { icon: <Phone className="size-6" />, t: "Call (2nd line)", v: s.phone2, href: telLink(s.phone2) },
    s.email && { icon: <Mail className="size-6" />, t: "Email", v: s.email, href: `mailto:${s.email}` },
    { icon: <FacebookIcon className="size-6" />, t: "Facebook", v: "Capitan Motorbikes", href: s.facebookUrl },
  ].filter(Boolean) as { icon: React.ReactNode; t: string; v: string; href: string }[];

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-mist">
        <BannerRider />
        <div className="container-x relative flex flex-col gap-2 py-10">
          <h1 className="anim-rise display text-5xl sm:text-[56px]">Contact us</h1>
          <p className="text-[#444]">
            Questions about a bike, prices or swaps? The fastest way to reach us is WhatsApp.
          </p>
        </div>
      </section>

      <section className="container-x pt-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ways.map((w, i) => (
            <a
              key={w.t}
              href={w.href}
              className="reveal-ride flex flex-col gap-2 border border-line p-5 transition-[border-color,transform] hover:-translate-y-1 hover:border-ink"
              style={{ "--d": i } as React.CSSProperties}
            >
              {w.icon}
              <span className="text-base font-semibold">{w.t}</span>
              <span className="text-sm break-words text-steel">{w.v}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="container-x grid gap-8 py-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-3">
          <div className="min-h-[420px] flex-1 border border-line">
            <MapEmbed query={s.mapQuery} />
          </div>
          <p className="text-sm text-[#444]">
            {s.address} ·{" "}
            <a
              className="underline"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.mapQuery)}`}
            >
              Open in Google Maps
            </a>
          </p>
        </div>
        <div className="flex flex-col gap-5 border border-line p-6 sm:p-7">
          <h2 className="display text-3xl">Send a message</h2>
          <ContactForm />
          <div className="flex flex-col gap-1 border-t border-line pt-4 text-sm">
            <span className="font-semibold">Opening hours</span>
            <span className="text-[#444]">{s.hoursWeekdays}</span>
            <span className="text-[#444]">{s.hoursSunday}</span>
          </div>
        </div>
      </section>
    </>
  );
}
