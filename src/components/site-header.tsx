import Link from "next/link";
import { Search } from "lucide-react";
import { getSettings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/format";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NAV_LINKS } from "./site-nav";
import { WhatsAppIcon } from "./icons";
import { ScrollRider } from "./scroll-rider";

export async function SiteHeader() {
  const s = await getSettings();
  const wa = whatsappLink(s.whatsapp, "Hi Capitan Motorbikes, I'd like to ask about a motorbike.");
  return (
    <header className="sticky top-0 z-40 bg-white [--header-h:72px]">
      <div className="hidden bg-charcoal text-[13px] text-[#f2f2f2] md:block">
        <div className="container-x flex items-center justify-between gap-6 py-2">
          <span>
            {s.address} · {s.hoursWeekdays}
          </span>
          <span className="flex gap-5">
            {s.phone && (
              <a href={telLink(s.phone)} className="hover:underline">
                Call {s.phone}
              </a>
            )}
            {s.phone2 && (
              <a href={telLink(s.phone2)} className="hover:underline">
                {s.phone2}
              </a>
            )}
            {s.whatsapp && (
              <a href={wa} className="hover:underline">
                WhatsApp {s.whatsapp}
              </a>
            )}
          </span>
        </div>
      </div>
      <div className="border-b border-line">
        <div className="container-x flex h-[72px] items-center justify-between gap-6">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
            {NAV_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="py-2 hover:underline underline-offset-8">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              href="/motorbikes"
              aria-label="Search motorbikes"
              className="flex size-11 items-center justify-center border border-[#bdbdbd] hover:bg-mist"
            >
              <Search className="size-[18px]" />
            </Link>
            <a href={wa} className="btn-dark hidden sm:inline-flex">
              <WhatsAppIcon className="size-4" /> Chat on WhatsApp
            </a>
            <MobileNav whatsappHref={wa} />
          </div>
        </div>
      </div>
      <ScrollRider />
    </header>
  );
}
