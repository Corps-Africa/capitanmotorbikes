export function MapEmbed({ query }: { query: string }) {
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
  return (
    <iframe
      title="Map showing Capitan Motorbikes"
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="block h-full min-h-[320px] w-full border-0 grayscale"
    />
  );
}
