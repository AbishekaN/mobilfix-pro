export function LoadingSpinner({ label = "Loading" }: { label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-300 border-t-brand-orange" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
