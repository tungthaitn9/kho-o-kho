import { ImageResponse } from "next/og";
import { loadGoogleFont, ogSize } from "@/lib/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — Khô ăn liền đóng hộp`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  const title = "Khô ăn liền đóng hộp";
  const sub = "Khô bò · Khô gà lá chanh · Khô mực · Cá cơm rim";
  const font = await loadGoogleFont("Be Vietnam Pro", 800, title + sub + site.name + site.tagline);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "radial-gradient(circle at 80% 40%, #E0452B, #5A140A 50%, #0c0806)",
          color: "#F4EBDD",
          fontFamily: font ? "BVP" : undefined,
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 6, opacity: 0.8 }}>{site.name.toUpperCase()}</div>
        <div style={{ fontSize: 104, lineHeight: 1, marginTop: 24 }}>{title}</div>
        <div style={{ fontSize: 36, marginTop: 28, opacity: 0.85 }}>{sub}</div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "BVP", data: font, weight: 800, style: "normal" }] : undefined },
  );
}
