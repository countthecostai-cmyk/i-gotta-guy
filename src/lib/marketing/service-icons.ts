import { Leaf, SprayCan, Sprout, TreePalm, Truck, Wrench, type LucideIcon } from "lucide-react";
import type { FEATURED_SERVICES } from "@/lib/marketing/content";

/** Icons for the static featured services, shared by the home and services pages. */
export const SERVICE_ICONS: Record<(typeof FEATURED_SERVICES)[number]["icon"], LucideIcon> = {
  mow: Sprout,
  leaf: Leaf,
  tree: TreePalm,
  spray: SprayCan,
  truck: Truck,
  wrench: Wrench,
};
