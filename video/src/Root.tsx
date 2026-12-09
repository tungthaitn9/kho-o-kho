import { AbsoluteFill, Composition, Series, interpolate, useCurrentFrame } from "remotion";
import { fontFamily } from "./fonts";
import { BRAND, products, type VideoProduct } from "./data";
import { ProductScene } from "./ProductScene";

const SCENE = 75; // 2.5s @30fps
const OUTRO = 60;

function Outro() {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 15], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#14100D", color: "#F4EBDD", alignItems: "center", justifyContent: "center", fontFamily, opacity: o }}>
      <div style={{ fontSize: 120, fontWeight: 800 }}>{BRAND}</div>
      <div style={{ fontSize: 44, marginTop: 20, opacity: 0.8 }}>Mở hộp là ăn · Ship toàn quốc</div>
    </AbsoluteFill>
  );
}

/** Video 16:9 cho landing page: lần lượt từng vị khô. */
function HeroLoop() {
  return (
    <AbsoluteFill style={{ background: "#0c0806" }}>
      <Series>
        {products.map((p) => (
          <Series.Sequence key={p.slug} durationInFrames={SCENE}>
            <ProductScene p={p} />
          </Series.Sequence>
        ))}
        <Series.Sequence durationInFrames={OUTRO}>
          <Outro />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
}

/** Video dọc 9:16 cho TikTok/Reels — truyền slug qua --props để render từng sản phẩm. */
function ProductReel({ slug }: { slug: string }) {
  const p: VideoProduct = products.find((x) => x.slug === slug) ?? products[0];
  return (
    <AbsoluteFill style={{ background: "#0c0806" }}>
      <Series>
        <Series.Sequence durationInFrames={150}>
          <ProductScene p={p} vertical />
        </Series.Sequence>
        <Series.Sequence durationInFrames={OUTRO}>
          <Outro />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
}

export function RemotionRoot() {
  return (
    <>
      <Composition id="HeroLoop" component={HeroLoop} width={1920} height={1080} fps={30} durationInFrames={products.length * SCENE + OUTRO} />
      <Composition
        id="ProductReel"
        component={ProductReel}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={150 + OUTRO}
        defaultProps={{ slug: products[0].slug }}
      />
    </>
  );
}
