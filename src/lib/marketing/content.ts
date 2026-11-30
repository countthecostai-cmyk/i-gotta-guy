/** Static marketing copy: FAQ, testimonials. Not user data — editorial content. */

export const FAQS: { question: string; answer: string }[] = [
  {
    question: "How does I Gotta Guy work?",
    answer:
      "Tell us what you need done, share a few details about the job and your address, and we match you with a local Guy. You'll see the price before you confirm, track the job in real time, and pay securely once it's done.",
  },
  {
    question: "How much does it cost?",
    answer:
      "Pricing depends on the service — some jobs are flat-rate, some are hourly, and larger or more custom jobs get a quote from your Guy before any work begins. You always see the price up front, and there are never hidden fees.",
  },
  {
    question: "Who are the Guys?",
    answer:
      "Guys are local, independent service providers who apply to join the platform. Every Guy completes an application and profile before they can accept jobs, and their rating and completed-job history are visible on their profile.",
  },
  {
    question: "Is it safe to let a Guy into my home or onto my property?",
    answer:
      "Trust and safety are core to how we operate. Guys go through an application and verification process, and every job is tied to a real identity, a job record, and a rating — see our Trust & Safety page for details on what's currently verified.",
  },
  {
    question: "What if I'm not happy with the job?",
    answer:
      "Every job can be rated and reviewed, and our support team is available if something goes wrong. Depending on the situation, we can help coordinate a fix, a partial refund, or escalate a dispute.",
  },
  {
    question: "How do I pay?",
    answer:
      "You add a payment method when you book. You're only charged once the job is scheduled or completed (depending on the service), and you can add a tip afterward if you'd like.",
  },
  {
    question: "Can I schedule a job for later, or do I need it done now?",
    answer:
      "Both. You can request a service as soon as possible, or pick a date and time that works for you.",
  },
  {
    question: "How do I become a Guy?",
    answer:
      "Sign up, tell us which services you offer and where, and submit your application. Once approved, you can set your availability, pricing, and start accepting jobs. Visit the Become a Guy page to get started.",
  },
];

/** Questions a would-be Guy asks, shown on the Become a Guy page. */
export const GUY_FAQS: { question: string; answer: string }[] = [
  {
    question: "How do I become a Guy?",
    answer:
      "Sign up, tell us which services you offer and where, and submit your application. Once you're approved, set your availability and start accepting jobs.",
  },
  {
    question: "Do I pick which jobs I take?",
    answer:
      "Yes. Jobs that match your services and area show up in the app, and you accept the ones that fit your schedule. Nobody assigns you work you didn't choose.",
  },
  {
    question: "How do I get paid?",
    answer:
      "You connect a payout account during setup. When a job is complete, your earnings and any tip are paid out to it. Every job shows the service amount, platform fee and tip separately.",
  },
  {
    question: "Can I set my own area and hours?",
    answer:
      "Yes. You choose your service area and your availability, and you can turn availability off whenever you need a break.",
  },
  {
    question: "Who checks a Guy before they get jobs?",
    answer:
      "Every Guy completes an application and profile before receiving jobs. Our Trust & Safety page explains what we currently verify.",
  },
];

/**
 * Sample reviews only: they illustrate the experience and are always shown
 * with a "Sample" label. Swap in real, permissioned customer reviews here
 * once jobs are being rated.
 */
export const TESTIMONIALS: { quote: string; name: string; detail: string }[] = [
  {
    quote:
      "Yard was way overgrown after a rainy couple of weeks. Booked it on my phone at lunch and it was cut and edged the next day.",
    name: "Sample review",
    detail: "Customer · Lawn Mowing",
  },
  {
    quote:
      "I like that I know the price before anyone shows up. No surprises, no upselling at the door.",
    name: "Sample review",
    detail: "Customer · Yard Cleanup",
  },
  {
    quote:
      "As a Guy, I pick my own area and hours. Jobs come in, I take what fits, and getting paid is simple.",
    name: "Sample review",
    detail: "Guy · Lawn & Yard",
  },
];

export const HOW_IT_WORKS_STEPS: { title: string; description: string }[] = [
  {
    title: "Tell us what you need",
    description: "Pick a service, describe the job, add photos if it helps, and share your address.",
  },
  {
    title: "See your price",
    description: "Flat-rate and hourly jobs show a price instantly. Bigger jobs get a quote from your Guy first.",
  },
  {
    title: "A Guy takes the job",
    description: "A local Guy accepts, and you can track their status and message them right in the app.",
  },
  {
    title: "It gets done — you pay when it's done",
    description: "Your Guy completes the work, you review the job, and payment (plus tip, if you'd like) is handled securely.",
  },
];

/**
 * Lawn-first service highlights for the home page. Names and slugs mirror
 * the seeded catalog (supabase/migrations/0003 + 0019), so each card links
 * to that service's real page. No prices here on purpose: real prices come
 * from the live catalog in the app.
 */
export const FEATURED_SERVICES: {
  name: string;
  slug: string;
  blurb: string;
  icon: "mow" | "leaf" | "tree" | "spray" | "truck" | "wrench";
  featured?: boolean;
}[] = [
  { name: "Lawn Mowing", slug: "lawn-mowing", blurb: "Mow, edge, and blow off. Clean lines every visit.", icon: "mow", featured: true },
  { name: "Yard Cleanup", slug: "yard-cleanup", blurb: "Leaves, debris, and overgrowth, gone.", icon: "leaf" },
  { name: "Tree Trimming", slug: "tree-trimming", blurb: "Trim, shape, or take down branches.", icon: "tree" },
  { name: "Pressure Washing", slug: "pressure-washing", blurb: "Driveways, siding, and patios like new.", icon: "spray" },
  { name: "Junk Removal", slug: "junk-removal", blurb: "Haul it away, no questions asked.", icon: "truck" },
  { name: "General Handyman", slug: "general-handyman", blurb: "Small repairs and fixes around the house.", icon: "wrench" },
];

export const MARQUEE_ITEMS = [
  "Lawn mowing",
  "Edging",
  "Yard cleanup",
  "Tree trimming",
  "Pressure washing",
  "Junk removal",
  "Hauling",
  "Handyman",
  "Moving help",
  "Painting",
];
