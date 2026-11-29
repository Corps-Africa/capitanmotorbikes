import Link from "next/link";

export function SectionHeading({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <h2 className="display text-4xl sm:text-[40px]">{title}</h2>
      {href && (
        <Link href={href} className="text-sm font-semibold hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}
