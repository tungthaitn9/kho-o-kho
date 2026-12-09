export function TextPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-32 md:px-8">
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
      <div className="mt-8 space-y-5 text-cream/80 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-cream [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
    </article>
  );
}
