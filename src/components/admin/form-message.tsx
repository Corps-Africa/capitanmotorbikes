export function FormMessage({ state }: { state: { ok?: boolean; error?: string; message?: string } | null }) {
  if (!state) return null;
  if (state.error)
    return (
      <p role="alert" className="border border-[#9b1c1c] bg-[#fdf2f2] p-3 text-sm text-[#9b1c1c]">
        {state.error}
      </p>
    );
  if (state.message)
    return (
      <p role="status" className="border border-ink bg-mist p-3 text-sm">
        {state.message}
      </p>
    );
  return null;
}
