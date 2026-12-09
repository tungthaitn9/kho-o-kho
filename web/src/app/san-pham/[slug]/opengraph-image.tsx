import { ImageResponse } from "next/og";
import { loadGoogleFont, ogSize } from "@/lib/og";
import { getProductBySlug } from "@/lib/queries";
import { formatVnd, site } from "@/lib/site";

export const alt = "Ảnh sản phẩm khô ăn liền";
export const size = ogSize;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  const name = p?.name ?? site.name;
  const flavor = p?.flavor ?? site.tagline;
  const price = p ? `Chỉ từ ${formatVnd(Math.min(...p.variants.map((v) => v.price)))}` : "";
  const accent = p?.accent ?? "#E0452B";
  const deep = p?.accentDeep ?? "#5A140A";
  const text = name + flavor + price + site.name + "KHÔ ĂN LIỀN";
  const font = await loadGoogleFont("Be Vietnam Pro", 800, text);
  // Trình tạo ảnh OG chỉ đọc được PNG/JPG; ảnh WebP/AVIF thì vẫn vẽ hũ
  const packshot = p?.packshot && /\.(png|jpe?g)$/i.test(p.packshot) ? p.packshot : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: `radial-gradient(circle at 75% 50%, ${accent}, ${deep} 55%, #0c0806)`,
          color: "#F4EBDD",
          fontFamily: font ? "BVP" : undefined,
          padding: 72,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 700 }}>
          <div style={{ fontSize: 26, letterSpacing: 6, opacity: 0.8 }}>{site.name.toUpperCase()}</div>
          <div style={{ fontSize: 88, lineHeight: 1, marginTop: 20 }}>{name}</div>
          <div style={{ fontSize: 36, marginTop: 20, opacity: 0.9 }}>{flavor}</div>
          {price && (
            <div style={{ display: "flex", marginTop: 40 }}>
              <div style={{ background: "#F4EBDD", color: "#14100D", borderRadius: 999, padding: "14px 32px", fontSize: 32 }}>{price}</div>
            </div>
          )}
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center" }}>
          {packshot ? (
            <img src={packshot} alt="" width={360} height={480} style={{ objectFit: "contain" }} />
          ) : (
          /* Hũ giản lược */
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ width: 230, height: 54, borderRadius: 12, background: "linear-gradient(90deg,#5b4a3c,#d9c7a7,#3a2e25)" }} />
            <div
              style={{
                width: 260,
                height: 330,
                borderRadius: 26,
                marginTop: -6,
                background: `linear-gradient(180deg, ${accent}, ${deep})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 40px 60px rgba(0,0,0,.5)",
              }}
            >
              <div style={{ width: "100%", height: 130, background: "#F4EBDD", color: "#24150E", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, textAlign: "center", padding: 12 }}>
                KHÔ ĂN LIỀN
              </div>
            </div>
          </div>
          )}
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "BVP", data: font, weight: 800, style: "normal" }] : undefined },
  );
}
