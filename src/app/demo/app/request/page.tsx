import { DemoRequestForm } from "@/components/demo/demo-request-form";

export const metadata = { title: "Book a mow" };

export default function DemoRequestPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand">Lawn Mowing</p>
        <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink">Book a mow</h1>
        <p className="mt-2 text-sm text-ink-soft">Mow, edge, and blow off. You&apos;ll see the price before you book.</p>
      </div>
      <DemoRequestForm />
    </div>
  );
}
