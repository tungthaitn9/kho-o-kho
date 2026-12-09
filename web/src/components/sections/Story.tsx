import { Reveal } from "@/components/ui/Reveal";

const STEPS = [
  { n: "01", title: "Chọn nguyên liệu", text: "Thịt tươi trong ngày từ lò mổ có kiểm dịch, lóc gân và xé sợi bằng tay." },
  { n: "02", title: "Tẩm ướp 12 giờ", text: "Gia vị tự pha theo công thức gia truyền: sả, ớt, tỏi, mật ong, lá chanh." },
  { n: "03", title: "Sấy than hồng", text: "Sấy chậm trên than củi nhãn để sợi khô săn lại, giữ mùi khói đặc trưng." },
  { n: "04", title: "Đóng hũ kín", text: "Để nguội, hút ẩm và đóng nắp nhôm ngay — mở hộp là ăn, giữ vị đến 6 tháng." },
];

export function Story() {
  return (
    <section id="quy-trinh" className="relative mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-8" aria-labelledby="story-title">
      <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr]">
        <Reveal className="md:sticky md:top-28 md:self-start">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent transition-colors duration-700">Quy trình</p>
          <h2 id="story-title" className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-6xl">
            Từ bếp than <br /> đến tay bạn
          </h2>
          <p className="mt-5 max-w-md text-cream/70">
            Mỗi mẻ khô chỉ làm 30kg để giữ chất lượng đồng đều. Không phẩm màu, không hàn the, không chất bảo quản độc hại.
          </p>
        </Reveal>
        <ol className="space-y-5">
          {STEPS.map((s, i) => (
            <li key={s.n}>
              <Reveal delay={i * 0.06}>
                <div className="group flex gap-6 rounded-[24px] border border-cream/10 bg-ink-2 p-7 transition-colors duration-500 hover:border-accent/60">
                  <span className="font-display text-5xl font-extrabold text-accent/80 transition-colors duration-700">{s.n}</span>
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
