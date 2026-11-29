import Link from "next/link";
import { Suspense } from "react";
import { Bike, ExternalLink, Inbox, Layers, LogOut, Newspaper, Settings, Users } from "lucide-react";
import { RidingLoader } from "@/components/riding-loader";
import { logout } from "@/app/actions/auth";
import { adminNewEnquiryCount } from "@/lib/admin-data";

const NAV = [
  { href: "/admin/bikes", label: "Bikes", icon: Bike },
  { href: "/admin/enquiries", label: "Enquiries", icon: Inbox, badge: true },
  { href: "/admin/posts", label: "News posts", icon: Newspaper },
  { href: "/admin/taxonomy", label: "Categories & brands", icon: Layers },
  { href: "/admin/settings", label: "Site settings", icon: Settings },
  { href: "/admin/users", label: "Users", icon: Users },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="bg-charcoal text-[#e6e6e6] lg:sticky lg:top-0 lg:h-screen lg:w-[240px] lg:shrink-0">
        <div className="flex items-center justify-between px-4 py-4 lg:block lg:px-6 lg:py-6">
          <Link href="/admin/bikes" className="display text-[22px] tracking-[0.12em] text-white">
            Capitan · Admin
          </Link>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:px-3">
          {NAV.map(({ href, label, icon: Icon, badge }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-11 shrink-0 items-center gap-2.5 px-3 text-sm whitespace-nowrap hover:bg-white/10"
            >
              <Icon className="size-4" aria-hidden="true" />
              {label}
              {badge && (
                <Suspense fallback={null}>
                  <EnquiryBadge />
                </Suspense>
              )}
            </Link>
          ))}
          <div className="hidden flex-1 lg:block" />
          <Link
            href="/"
            target="_blank"
            className="flex min-h-11 shrink-0 items-center gap-2.5 px-3 text-sm whitespace-nowrap hover:bg-white/10 lg:mt-8"
          >
            <ExternalLink className="size-4" aria-hidden="true" /> View website
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="flex min-h-11 w-full shrink-0 items-center gap-2.5 px-3 text-sm whitespace-nowrap hover:bg-white/10"
            >
              <LogOut className="size-4" aria-hidden="true" /> Log out
            </button>
          </form>
        </nav>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">
        <Suspense fallback={<RidingLoader />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}

async function EnquiryBadge() {
  const n = await adminNewEnquiryCount().catch(() => 0);
  if (!n) return null;
  return (
    <span className="ml-auto bg-white px-1.5 py-0.5 text-[11px] font-bold text-ink" aria-label={`${n} new`}>
      {n}
    </span>
  );
}
