import { cn } from "@/lib/cn";

export function BrandLogo({ className }: { className?: string }) {
  return (
    <div className={cn("inline-flex items-center gap-2", className)} aria-label="MobilFix Pro">
      <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-brand-black text-brand-orange">
        <svg viewBox="0 0 32 32" className="h-6 w-6" fill="none">
          <path d="M16 3 27 9v14l-11 6-11-6V9l11-6Z" stroke="currentColor" strokeWidth="2" />
          <path d="m11 17 3-3 4 4 3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="font-heading text-lg font-extrabold tracking-tight sm:text-xl">
        <span>Mobil</span><span className="text-brand-orange">Fix</span>{" "}
        <span className="rounded-md bg-brand-yellow px-1.5 py-0.5 text-sm text-brand-black">Pro</span>
      </span>
    </div>
  );
}
