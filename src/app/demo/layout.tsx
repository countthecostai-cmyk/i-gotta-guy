import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "App demo", template: "%s | I Gotta Guy demo" },
  robots: { index: false, follow: false },
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
