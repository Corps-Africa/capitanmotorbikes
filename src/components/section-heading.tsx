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
    <div className="reveal mb-6 flex flex-wrap items-end justify-between gap-3">
      <h2 className="display relative pb-2 text-4xl sm:text-[40px]">
        {title}
        <span aria-hidden="true" className="absolute bottom-0 left-0 h-[3px] w-12 bg-ink" />
      </h2>
      {href && (
        <Link href={href} className="text-sm font-semibold hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}
