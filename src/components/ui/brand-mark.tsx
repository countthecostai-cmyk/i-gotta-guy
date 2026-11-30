import { cn } from "@/lib/utils";

/**
 * The I Gotta Guy Lawn Service badge (black disc, palm tree, "GUY" in
 * sun-to-grass gradient), redrawn as a crisp vector from the hat/flyer
 * artwork. Lives at public/brand/igg-badge.svg; PNG renders of it are under
 * public/icons and public/brand.
 */
export function BrandIcon({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small static SVG; next/image adds nothing here
    <img
      src="/brand/igg-badge.svg"
      alt="I Gotta Guy Lawn Service"
      width={512}
      height={512}
      className={cn("inline-block shrink-0 object-contain", className)}
    />
  );
}

/**
 * Site wordmark: the badge plus a condensed "I GOTTA GUY" lockup. At header
 * size the badge's own lettering is too small to read, so the text lockup
 * carries the name and the badge carries the look. Pass `showText={false}`
 * for badge-only placements.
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
      {showIcon && <BrandIcon className={cn("h-10 w-10 drop-shadow-[0_0_12px_rgba(168,224,74,0.25)]", iconClassName)} />}
      {showText ? (
        <span className="flex flex-col leading-none">
          <span className={cn("font-poster text-xl font-extrabold tracking-wide text-ink", textClassName)}>
            I Gotta <span className="text-grass">Guy</span>
          </span>
          <span className="mt-0.5 font-poster text-[10px] font-semibold tracking-[0.28em] text-ink-soft">
            Lawn Service
          </span>
        </span>
      ) : (
        <span className="sr-only">I Gotta Guy</span>
      )}
    </span>
  );
}
