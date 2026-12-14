import { Reveal } from "@/components/ui/Reveal";
import { DEFAULT_HOME, type HomeSettings } from "@/lib/home";

export function Story({ content = DEFAULT_HOME.story }: { content?: HomeSettings["story"] }) {
  return (
    <section id="quy-trinh" className="relative mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8" aria-labelledby="story-title">
      <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="md:sticky md:top-28 md:self-start">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent transition-colors duration-700">{content.eyebrow}</p>
          <h2 id="story-title" className="mt-2 whitespace-pre-line font-display text-4xl font-extrabold tracking-tight md:text-6xl">
            {content.title}
          </h2>
          {content.text && <p className="mt-5 max-w-md whitespace-pre-line text-cream/70">{content.text}</p>}
        </Reveal>
        <ol className="space-y-5">
          {content.steps.map((s, i) => (
            <li key={i}>
              <Reveal delay={i * 0.06}>
                <div className="group flex gap-6 rounded-[24px] border border-cream/10 bg-ink-2 p-7 transition-colors duration-500 hover:border-accent/60">
                  <span className="font-display text-5xl font-extrabold text-accent/80 transition-colors duration-700">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-2xl font-bold">{s.title}</h3>
                    <p className="mt-2 text-cream/70">{s.text}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
