"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "./site-nav";

export function MobileNav({ whatsappHref }: { whatsappHref: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 items-center justify-center border border-[#bdbdbd] bg-white"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-[var(--header-h,72px)] bottom-0 z-50 overflow-y-auto border-t border-line bg-white"
        >
          <nav aria-label="Mobile" className="flex flex-col px-4 py-4">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="display border-b border-line py-4 text-2xl"
              >
                {l.label}
              </Link>
            ))}
            <a href={whatsappHref} className="btn-dark mt-6 min-h-12 text-base">
              Chat on WhatsApp
            </a>
          </nav>
        </div>
      )}
    </div>
  );
}
