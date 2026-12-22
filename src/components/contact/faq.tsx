import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

/** Answers describe the documented design and say what is not open yet. */
const questions = [
  {
    q: "How do I become a seller?",
    a: "Choose “Sell” when you register. An admin reviews the account before it can list anything.",
  },
  {
    q: "Are listings checked before they appear?",
    a: "Yes. Every listing waits for admin approval before it reaches the public marketplace.",
  },
  {
    q: "Can I buy and pay online now?",
    a: "Not yet. Checkout and payments are designed but not connected, so no money can be taken.",
  },
  {
    q: "Who can leave a review?",
    a: "Only the buyer, once per order, after the item has been delivered.",
  },
];

export function Faq() {
  return (
    <section aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="font-display text-xl font-bold text-ink">
        Common questions
      </h2>
      <Accordion className="mt-2">
        {questions.map(({ q, a }) => (
          <AccordionItem key={q} value={q}>
            <AccordionTrigger>{q}</AccordionTrigger>
            <AccordionContent>
              <p className="text-ink-500">{a}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
