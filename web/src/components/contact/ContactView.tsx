import {
  isPlaceholderLink,
  mapEmbedUrl,
  mapLinkUrl,
  mapQueryOf,
  telHref,
  zaloHref,
  type ContactSettings,
} from "@/lib/contact";
import { ContactForm } from "./ContactForm";

/* ---------- icon ---------- */
const I = {
  phone: "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z",
  mail: "M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm0 2v.4l8 5 8-5V7H4Zm16 2.8-7.5 4.7a1 1 0 0 1-1 0L4 9.8V17h16V9.8Z",
  pin: "M12 2a7 7 0 0 1 7 7c0 5.2-7 13-7 13S5 14.2 5 9a7 7 0 0 1 7-7Zm0 4.5A2.5 2.5 0 1 0 12 11.5 2.5 2.5 0 0 0 12 6.5Z",
  clock: "M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm1 3v4.6l3.2 1.9-1 1.7L11 12.7V7h2Z",
  chat: "M12 3c5 0 9 3.6 9 8s-4 8-9 8c-1 0-2-.1-2.9-.4L4 20l1.3-3.7C3.9 14.9 3 13 3 11c0-4.4 4-8 9-8Z",
  fb: "M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7h3l.5-4h-3.5V8.8c0-.5.3-.8.8-.8Z",
  tiktok: "M16.5 3c.4 2.3 1.9 3.8 4.2 4v3.4c-1.6 0-3-.5-4.2-1.3v6.4A6 6 0 1 1 10 9.6v3.5a2.6 2.6 0 1 0 2.9 2.5V3h3.6Z",
  bag: "M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7h3Zm2 0h6V6a3 3 0 0 0-6 0v1Z",
  arrow: "M13.2 5.3 20 12l-6.8 6.7-1.4-1.4 4.3-4.3H4v-2h12.1l-4.3-4.3 1.4-1.4Z",
} as const;

function Icon({ d, className = "size-5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={d} />
    </svg>
  );
}

type Channel = { key: string; label: string; value: string; href: string; icon: React.ReactNode; tone: string; external?: boolean };

/**
 * Trang Liên hệ. Dùng chung cho trang thật và khung xem trước trong admin (không dùng gì riêng của máy chủ).
 * preview: form không gửi thật.
 */
export function ContactView({ c, preview = false }: { c: ContactSettings; preview?: boolean }) {
  const zalo = zaloHref(c);
  const tel = telHref(c.phone);
  const real = (u: string) => (u && !isPlaceholderLink(u) ? u : "");
  const mapQ = mapQueryOf(c);

  const channels: Channel[] = [
    tel && { key: "phone", label: "Hotline", value: c.phone, href: tel, icon: <Icon d={I.phone} />, tone: "bg-accent text-ink" },
    zalo && {
      key: "zalo",
      label: "Chat Zalo",
      value: c.zalo && !/^https?:/i.test(c.zalo) ? c.zalo : c.phone || "Nhắn ngay",
      href: zalo,
      icon: <span className="text-[13px] font-extrabold tracking-tight">Zalo</span>,
      tone: "bg-[#0068FF] text-white",
      external: true,
    },
    real(c.messenger) && {
      key: "messenger",
      label: "Messenger",
      value: "Nhắn tin Facebook",
      href: real(c.messenger),
      icon: <Icon d={I.chat} />,
      tone: "bg-gradient-to-br from-[#00b2ff] to-[#a033ff] text-white",
      external: true,
    },
    c.email && { key: "email", label: "Email", value: c.email, href: `mailto:${c.email}`, icon: <Icon d={I.mail} />, tone: "bg-cream text-ink" },
  ].filter(Boolean) as Channel[];

  const socials = [
    real(c.facebook) && { label: "Facebook", href: real(c.facebook), d: I.fb },
    real(c.tiktok) && { label: "TikTok", href: real(c.tiktok), d: I.tiktok },
    real(c.shopee) && { label: "Shopee", href: real(c.shopee), d: I.bag },
  ].filter(Boolean) as { label: string; href: string; d: string }[];

  return (
    <div className="relative overflow-hidden">
      {/* nền mờ ấm phía trên */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/15 blur-[120px]"
      />

      <div className="relative mx-auto max-w-7xl px-5 pb-24 pt-32 md:px-8 md:pt-40">
        {/* ===== Mở đầu ===== */}
        <header data-contact-part="intro" className="max-w-3xl">
          {c.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">{c.eyebrow}</p>}
          <h1 className="mt-3 whitespace-pre-line font-display text-5xl font-extrabold leading-[0.95] tracking-tight md:text-7xl">
            {c.title}
          </h1>
          {c.intro && <p className="mt-6 max-w-xl whitespace-pre-line text-lg text-cream/70">{c.intro}</p>}
          {c.hours && (
            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-cream/10 bg-ink-2/80 px-4 py-2 text-sm text-cream/80">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              {c.hours}
            </p>
          )}
        </header>

        {/* ===== Kênh liên hệ ===== */}
        {channels.length > 0 && (
          <div data-contact-part="channels" className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-3">
            {channels.map((ch) => (
              <a
                key={ch.key}
                href={ch.href}
                {...(ch.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="group relative flex flex-col justify-between gap-8 rounded-3xl border border-cream/10 bg-ink-2 p-5 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-cream/25"
              >
                <div className="flex items-start justify-between">
                  <span className={`grid size-12 place-items-center rounded-2xl shadow-lg shadow-black/30 ${ch.tone}`}>{ch.icon}</span>
                  <Icon d={I.arrow} className="size-5 -rotate-45 text-cream/30 transition-[transform,color] duration-300 group-hover:rotate-0 group-hover:text-accent" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-muted">{ch.label}</p>
                  <p className="mt-0.5 truncate font-display text-xl font-bold">{ch.value}</p>
                </div>
              </a>
            ))}
          </div>
        )}

        {/* ===== Lời nhắn + địa chỉ ===== */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          {c.form.show && (
            <section data-contact-part="form" className="rounded-[28px] border border-cream/10 bg-ink-2 p-6 md:p-8">
              <h2 className="font-display text-2xl font-bold md:text-3xl">{c.form.title}</h2>
              {c.form.text && <p className="mt-2 text-cream/65">{c.form.text}</p>}
              <ContactForm success={c.form.success} preview={preview} />
            </section>
          )}

          <section
            data-contact-part="address"
            className={`flex flex-col overflow-hidden rounded-[28px] border border-cream/10 bg-ink-2 ${c.form.show ? "" : "lg:col-span-2"}`}
          >
            <div className="space-y-5 p-6 md:p-8">
              {c.address && (
                <div className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-cream/5 text-accent">
                    <Icon d={I.pin} />
                  </span>
                  <div>
                    <p className="text-sm text-muted">Địa chỉ</p>
                    <p className="mt-0.5 font-medium">{c.address}</p>
                    {mapQ && (
                      <a
                        href={mapLinkUrl(mapQ)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline"
                      >
                        Chỉ đường <Icon d={I.arrow} className="size-4" />
                      </a>
                    )}
                  </div>
                </div>
              )}
              {c.hours && (
                <div className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-cream/5 text-accent">
                    <Icon d={I.clock} />
                  </span>
                  <div>
                    <p className="text-sm text-muted">Giờ làm việc</p>
                    <p className="mt-0.5 font-medium">{c.hours}</p>
                  </div>
                </div>
              )}
              {socials.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-cream/15 px-4 py-2 text-sm font-medium transition-colors hover:border-accent hover:text-accent"
                    >
                      <Icon d={s.d} className="size-4" />
                      {s.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
            {c.showMap && mapQ && (
              <div className="relative min-h-[260px] flex-1 border-t border-cream/10">
                {preview ? (
                  // xem trước: không tải bản đồ thật cho nhẹ
                  <div className="absolute inset-0 grid place-items-center bg-[repeating-linear-gradient(45deg,transparent_0_14px,rgba(255,255,255,.03)_14px_28px)] text-sm text-cream/50">
                    Bản đồ Google: {mapQ}
                  </div>
                ) : (
                  <iframe
                    title={`Bản đồ: ${mapQ}`}
                    src={mapEmbedUrl(mapQ)}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 size-full border-0 grayscale-[.35] invert-[.9] hue-rotate-180"
                  />
                )}
              </div>
            )}
          </section>
        </div>

        {/* ===== Đặt sỉ ===== */}
        {c.wholesale.show && (
          <section
            data-contact-part="wholesale"
            className="mt-6 flex flex-col items-start gap-6 rounded-[28px] bg-accent p-8 text-ink transition-colors duration-700 md:flex-row md:items-center md:p-10"
          >
            <div className="flex-1">
              <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{c.wholesale.title}</h2>
              {c.wholesale.text && <p className="mt-2 max-w-2xl whitespace-pre-line font-medium text-ink/75">{c.wholesale.text}</p>}
            </div>
            {c.wholesale.buttonLabel && zalo && (
              <a
                href={zalo}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full bg-ink px-7 py-4 font-semibold text-cream transition-transform hover:scale-105"
              >
                {c.wholesale.buttonLabel}
              </a>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
