import type { ReactNode } from "react";

/** Plain, readable layout for the privacy, terms and support pages. */
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">{title}</h1>
      {updated && <p className="mt-3 text-sm text-ink-soft">Last updated {updated}</p>}
      <div className="legal-prose mt-8 space-y-6 text-[15px] leading-relaxed text-ink-soft [&_a]:text-brand [&_a]:underline [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink [&_ul]:space-y-1.5">
        {children}
      </div>
    </section>
  );
}
