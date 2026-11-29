import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <span aria-hidden="true" className="rider h-20 text-ink" style={{ animation: "ride-off 4s ease-in-out infinite" }} />
      <p className="display text-7xl">404</p>
      <h1 className="text-xl font-semibold">We couldn&apos;t find that page</h1>
      <p className="text-steel">Looks like this one rode off. The bike may have been sold or the link is wrong.</p>
      <div className="flex gap-3">
        <Link href="/motorbikes" className="btn-dark">
          Browse motorbikes
        </Link>
        <Link href="/" className="btn-outline">
          Home
        </Link>
      </div>
    </div>
  );
}
