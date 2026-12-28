import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9", className)} aria-hidden="true">
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <ellipse
        cx="32"
        cy="32"
        rx="25"
        ry="10"
        transform="rotate(-28 32 32)"
        fill="none"
        strokeWidth="3"
        className="stroke-primary-foreground/60"
      />
      <path d="M32 46c-9-5-11-15-4-25 9 3 14 12 4 25z" className="fill-primary-foreground" />
      <path d="M31 44c-1-7 0-13 1-19" strokeWidth="2" fill="none" strokeLinecap="round" className="stroke-primary" />
      <circle cx="53" cy="20" r="4" className="fill-warning" />
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={tone === "light" ? "ring-1 ring-sidebar-border rounded-[10px]" : ""} />
      <span className="leading-tight">
        <span
          className={cn(
            "block font-display text-[1.05rem] font-semibold tracking-tight",
            tone === "light" ? "text-sidebar-accent-foreground" : "text-foreground",
          )}
        >
          CropWatch
        </span>
        <span
          className={cn(
            "block text-[0.68rem] font-medium uppercase tracking-[0.18em]",
            tone === "light" ? "text-sidebar-primary" : "text-muted-foreground",
          )}
        >
          from Orbit
        </span>
      </span>
    </span>
  );
}
