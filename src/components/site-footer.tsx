import Link from "next/link";
import { getCurrentYear, getSettings } from "@/lib/data";
import { telLink, whatsappLink } from "@/lib/format";
import { FacebookIcon, WhatsAppIcon } from "./icons";
import { Logo } from "./logo";

export async function SiteFooter() {
  const [s, year] = await Promise.all([getSettings(), getCurrentYear()]);
  return (
    <footer className="bg-charcoal text-sm text-[#e6e6e6]">
      <div className="container-x grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Logo light />
          <p className="leading-relaxed text-[#c8c8c8]">
            We make family through business. Brand new, slightly used and Ghana used motorbikes in Tamale. Swapping allowed.
          </p>
          <div className="flex gap-2.5">
            <a
              href={s.facebookUrl}
              aria-label="Capitan Motorbikes on Facebook"
              className="flex size-11 items-center justify-center border border-[#6b6b6b] hover:bg-white/10"
            >
              <FacebookIcon className="size-[18px]" />
            </a>
            <a
              href={whatsappLink(s.whatsapp)}
              aria-label="Chat on WhatsApp"
              className="flex size-11 items-center justify-center border border-[#6b6b6b] hover:bg-white/10"
            >
              <WhatsAppIcon className="size-[18px]" />
            </a>
          </div>
        </div>
        <FooterCol title="Shop">
          <Link href="/motorbikes">All motorbikes</Link>
          <Link href="/motorbikes?condition=new">New bikes</Link>
          <Link href="/motorbikes?condition=used">Used bikes</Link>
          <Link href="/sell-swap">Sell or swap</Link>
        </FooterCol>
        <FooterCol title="Company">
          <Link href="/about">About us</Link>
          <Link href="/news">News &amp; updates</Link>
          <Link href="/contact">Contact</Link>
        </FooterCol>
        <FooterCol title="Visit us">
          <span>{s.address}</span>
          {s.phone && <a href={telLink(s.phone)}>{s.phone}</a>}
          {s.phone2 && <a href={telLink(s.phone2)}>{s.phone2}</a>}
          {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
          <span>{s.hoursWeekdays}</span>
          <span>{s.hoursSunday}</span>
        </FooterCol>
      </div>
      <div className="border-t border-[#474747]">
        <div className="container-x flex flex-wrap justify-between gap-2 py-4 text-xs text-[#bdbdbd]">
          <span>© {year} Capitan Motorbikes. All rights reserved.</span>
          <Link href="/admin" className="hover:underline">
            Staff login
          </Link>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 [&_a:hover]:underline">
      <span className="mb-1 text-xs font-semibold tracking-widest text-white uppercase">{title}</span>
      {children}
    </div>
  );
}
