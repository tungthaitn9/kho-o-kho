import type { Faq as FaqT } from "@/lib/types";

/** FAQ dùng <details> — nội dung luôn có trong HTML (tốt cho SEO), không cần JS. */
export function Faq({ items, title = "Câu hỏi thường gặp" }: { items: FaqT[]; title?: string }) {
  return (
    <section className="mx-auto max-w-4xl px-5 py-24 md:px-8" aria-labelledby="faq-title">
      <h2 id="faq-title" className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
        {title}
      </h2>
      <div className="mt-10 divide-y divide-cream/10 border-y border-cream/10">
        {items.map((f) => (
          <details key={f.question} className="group py-5 [&::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-semibold">
              {f.question}
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-cream/20 transition-transform duration-300 group-open:rotate-45 group-open:bg-accent group-open:text-ink">
                +
              </span>
            </summary>
            <p className="mt-3 max-w-3xl text-cream/70">{f.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
