import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { fontFamily } from "./fonts";
import { Jar } from "./Jar";
import type { VideoProduct } from "./data";

/** Một cảnh sản phẩm: nền loang tròn, hũ rơi xuống nảy nhẹ, chữ hiện từng dòng. */
export function ProductScene({ p, vertical = false }: { p: VideoProduct; vertical?: boolean }) {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const reveal = interpolate(frame, [0, 22], [0, 150], { extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const drop = spring({ frame: frame - 6, fps, config: { stiffness: 110, damping: 13, mass: 0.9 } });
  const float = Math.sin(frame / 18) * 10;
  const line = (i: number) => {
    const s = spring({ frame: frame - 14 - i * 4, fps, config: { damping: 20 } });
    return { opacity: s, transform: `translateY(${(1 - s) * 40}px)` };
  };
  const jarSize = vertical ? width * 0.62 : height * 0.62;

  return (
    <AbsoluteFill
      style={{
        clipPath: `circle(${reveal}% at ${vertical ? "50% 38%" : "68% 50%"})`,
        background: `radial-gradient(110% 90% at ${vertical ? "50% 38%" : "68% 48%"}, ${p.accent}, ${p.accentDeep} 52%, #0c0806)`,
        fontFamily,
        color: "#F4EBDD",
      }}
    >
      {/* chữ nền */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: vertical ? "flex-start" : "center",
          justifyContent: "center",
          paddingTop: vertical ? height * 0.12 : 0,
          fontSize: vertical ? 260 : 320,
          fontWeight: 800,
          color: "transparent",
          WebkitTextStroke: "3px rgba(244,235,221,.25)",
          transform: `translateX(${interpolate(frame, [0, 90], [60, -60])}px)`,
          whiteSpace: "nowrap",
        }}
      >
        {p.name.split(" ").slice(0, 2).join(" ").toUpperCase()}
      </div>

      {/* hũ */}
      <div
        style={{
          position: "absolute",
          width: jarSize * 0.75,
          height: jarSize,
          left: vertical ? (width - jarSize * 0.75) / 2 : width * 0.68 - (jarSize * 0.75) / 2,
          top: vertical ? height * 0.14 : (height - jarSize) / 2,
          transform: `translateY(${(1 - drop) * -600 + float}px) rotate(${(1 - drop) * 18}deg)`,
          filter: "drop-shadow(0 50px 60px rgba(0,0,0,.55))",
        }}
      >
        <Jar id={p.slug} name={p.name} flavor={p.flavor} accent={p.accent} accentDeep={p.accentDeep} />
      </div>

      {/* chữ */}
      <div
        style={{
          position: "absolute",
          left: vertical ? 80 : width * 0.07,
          right: vertical ? 80 : undefined,
          top: vertical ? height * 0.62 : height * 0.3,
          width: vertical ? undefined : width * 0.42,
          textAlign: vertical ? "center" : "left",
        }}
      >
        <div style={{ ...line(0), fontSize: 30, letterSpacing: 8, opacity: 0.8 * line(0).opacity }}>KHÔ ĂN LIỀN · ĐÓNG HŨ</div>
        <div style={{ ...line(1), fontSize: vertical ? 110 : 120, fontWeight: 800, lineHeight: 0.95, marginTop: 20 }}>{p.name}</div>
        <div style={{ ...line(2), fontSize: 44, marginTop: 24 }}>{p.flavor}</div>
        <div style={{ ...line(3), marginTop: 40, display: "flex", justifyContent: vertical ? "center" : "flex-start" }}>
          <span style={{ background: "#F4EBDD", color: "#14100D", borderRadius: 999, padding: "16px 40px", fontSize: 48, fontWeight: 800 }}>{p.price}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
}
