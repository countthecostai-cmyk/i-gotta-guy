import { cn } from "@/lib/utils";

/**
 * I Gotta Guy Lawn Service mark, "Work Crew" look (Dec 2026): a plain green
 * square with "IGG", like the lettering on a work truck door. The original
 * hat badge (public/brand/igg-badge.svg) is still the app icon.
 */
export function BrandIcon({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="I Gotta Guy Lawn Service"
      className={cn(
        "inline-grid h-10 w-10 shrink-0 place-items-center rounded-md bg-brand font-poster text-[13px] font-extrabold tracking-[0.04em] text-on-brand [container-type:inline-size]",
        className,
      )}
    >
      <span className="text-[34cqw] leading-none" aria-hidden="true">
        IGG
      </span>
    </span>
  );
}

/**
 * Site wordmark: the IGG square plus "I Gotta Guy" and a small line under it.
 * Pass `showText={false}` for mark-only placements.
 */
export function Wordmark({
  className,
  textClassName,
  iconClassName,
  showIcon = true,
  showText = true,
}: {
  className?: string;
  textClassName?: string;
  iconClassName?: string;
  showIcon?: boolean;
  showText?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {showIcon && <BrandIcon className={iconClassName} />}
      {showText ? (
        <span className="flex flex-col leading-none">
          <span className={cn("font-poster text-lg font-bold text-ink", textClassName)}>I Gotta Guy</span>
          <span className="mt-1 text-[11px] font-medium text-ink-soft">Lawn Service · Corpus Christi</span>
        </span>
      ) : (
        <span className="sr-only">I Gotta Guy</span>
      )}
    </span>
  );
}
