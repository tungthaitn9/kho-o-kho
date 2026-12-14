import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { DEFAULT_CONTACT, zaloHref } from "@/lib/contact";
import { DEFAULT_HOME, type HomeSettings } from "@/lib/home";
import { formatVnd, site } from "@/lib/site";

export function FinalCta({
  content: c = DEFAULT_HOME.cta,
  zalo = zaloHref(DEFAULT_CONTACT),
}: {
  content?: HomeSettings["cta"];
  /** link Zalo theo thông tin liên hệ đã lưu */
  zalo?: string;
}) {
  const text = c.text.replaceAll("{freeship}", formatVnd(site.freeShipFrom));
  return (
    <section className="px-5 pb-24 md:px-8">
      <Reveal>
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-accent px-8 py-16 text-center text-ink transition-colors duration-700 md:py-24">
          <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-7xl">{c.title}</h2>
          {text && <p className="mx-auto mt-4 max-w-xl whitespace-pre-line text-lg font-medium text-ink/75">{text}</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={c.buttonHref} className="rounded-full bg-ink px-8 py-4 font-semibold text-cream transition-transform hover:scale-105">
              {c.buttonLabel}
            </Link>
            {c.zaloLabel && zalo && (
              <a href={zalo} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-ink px-8 py-4 font-semibold hover:bg-ink/10">
                {c.zaloLabel}
              </a>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
