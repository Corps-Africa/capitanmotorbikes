import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

type SP = Record<string, string | string[] | undefined>;

export default function LoginPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm border border-line bg-white p-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span aria-hidden="true" className="rider anim-ride-in h-14 text-charcoal" />
          <h1 className="display text-3xl">Capitan Admin</h1>
          <p className="text-sm text-steel">Sign in to manage bikes and the website.</p>
        </div>
        <Suspense fallback={<LoginForm next="" />}>
          <WithNext searchParams={searchParams} />
        </Suspense>
        <Link href="/" className="mt-6 block text-center text-sm text-steel hover:underline">
          ← Back to website
        </Link>
      </div>
    </div>
  );
}

async function WithNext({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  return <LoginForm next={typeof sp.next === "string" ? sp.next : ""} />;
}
