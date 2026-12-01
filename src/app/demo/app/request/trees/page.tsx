import { DemoTreeQuoteForm } from "@/components/demo/demo-tree-quote-form";

export const metadata = { title: "Tree trimming" };

export default function DemoTreeRequestPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand">Tree Trimming</p>
        <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink">Get a quote</h1>
        <p className="mt-2 text-sm text-ink-soft">
          Trim, shape, and clear branches. A local Guy sends you a price before anything is booked.
        </p>
      </div>
      <DemoTreeQuoteForm />
    </div>
  );
}
