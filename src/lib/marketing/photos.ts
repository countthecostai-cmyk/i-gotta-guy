/**
 * Real photos of yard work for the "Work Crew" look (Dec 2026). Free-to-use
 * Pexels photos, loaded from Pexels' image CDN. Swap in I Gotta Guy's own job
 * photos here once there are good ones.
 */
const px = (id: number, w: number, h?: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}${h ? `&h=${h}&fit=crop` : ""}`;

export const PHOTOS = {
  /** Mowing a back yard, wide. Home hero. */
  hero: px(20727438, 2200),
  heroSmall: px(20727438, 1100),
  /** Red mower on fresh-cut grass. Lawn mowing card. */
  lawn: px(3999647, 1200, 800),
  /** Arborist cutting branches. Tree trimming card. */
  tree: px(31127615, 1200, 800),
  /** Crew at work. "Why neighbors book us". */
  crew: px(32632465, 1400),
  /** Riding mower. Closing call to action. */
  rider: px(16550662, 2000),
  /** Small banner for the app's home screen. */
  appBanner: px(20727438, 900, 420),
} as const;

export const SERVICE_PHOTOS: Record<string, string> = {
  "lawn-mowing": PHOTOS.lawn,
  "tree-trimming": PHOTOS.tree,
};
