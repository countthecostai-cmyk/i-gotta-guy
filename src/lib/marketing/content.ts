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
      "Mowing is priced by the size of your lawn, and you see the price before you book. Tree trimming gets a quote from your Guy before any work begins. Either way, there are never hidden fees.",
  },
  {
    question: "Who are the Guys?",
    answer:
      "Guys are local, independent service providers we work with. Every Guy completes a profile before they can accept jobs, and their rating and completed-job history are visible on their profile.",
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
    detail: "Customer · Tree Trimming",
  },
];

export const HOW_IT_WORKS_STEPS: { title: string; description: string }[] = [
  {
    title: "Tell us what you need",
    description: "Pick a service, add your address and phone, and choose a time. No account needed.",
  },
  {
    title: "See your price",
    description: "Mowing shows a price right away. Tree work gets a quote from your Guy first.",
  },
  {
    title: "A Guy takes the job",
    description: "A local Guy accepts the job and calls or texts you to confirm the time.",
  },
  {
    title: "It gets done, then you pay",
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
  icon: "mow" | "tree";
  tag: string;
  points: string[];
  cta: string;
}[] = [
  {
    name: "Lawn Mowing",
    slug: "lawn-mowing",
    blurb: "Mow, edge, and blow off. Clean lines every visit.",
    icon: "mow",
    tag: "Our bread and butter",
    points: ["Mow, edge & blow off", "Front, back & side yards", "Overgrown? Just tell us when you book"],
    cta: "Book a mow",
  },
  {
    name: "Tree Trimming",
    slug: "tree-trimming",
    blurb: "Trim, shape, and clear the branches you don't want.",
    icon: "tree",
    tag: "Quoted per job",
    points: ["Trim and shape trees and shrubs", "Clear dead or overhanging branches", "Send a photo, get a quote first"],
    cta: "Get a quote",
  },
];

export const MARQUEE_ITEMS = [
  "Lawn mowing",
  "Edging",
  "Blow off",
  "Tree trimming",
  "Shaping",
  "Branch removal",
];
