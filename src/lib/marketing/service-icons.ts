import { Sprout, TreePalm, type LucideIcon } from "lucide-react";
import type { FEATURED_SERVICES } from "@/lib/marketing/content";

/** Icons for the featured services, shared by the home and services pages. */
export const SERVICE_ICONS: Record<(typeof FEATURED_SERVICES)[number]["icon"], LucideIcon> = {
  mow: Sprout,
  tree: TreePalm,
};
