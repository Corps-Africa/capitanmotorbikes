import { ContactBar } from "@/components/contact-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSettings } from "@/lib/data";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col pb-[76px] md:pb-0">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <SiteContactBar />
    </div>
  );
}

async function SiteContactBar() {
  const s = await getSettings();
  return (
    <ContactBar
      phone={s.phone}
      whatsapp={s.whatsapp}
      message="Hi Capitan Motorbikes, I'd like to ask about a motorbike."
    />
  );
}
