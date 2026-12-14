import type { FAQPage, ItemList } from "schema-dts";
import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { GiftCombo } from "@/components/sections/GiftCombo";
import { Marquee } from "@/components/sections/Marquee";
import { ProductGrid } from "@/components/sections/ProductGrid";
import { Reviews } from "@/components/sections/Reviews";
import { Story } from "@/components/sections/Story";
import { ProductShelf } from "@/components/sections/ProductShelf";
import { VideoShowcase } from "@/components/sections/VideoShowcase";
import { getHeroVideo } from "@/lib/hero-video";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProductStage } from "@/components/stage/ProductStage";
import { getProducts, getStage } from "@/lib/queries";
import { resolveConfigs, shelfProducts, stageProducts } from "@/lib/stage";
import { site } from "@/lib/site";

const homeFaqs = [
  {
    question: "Khô ăn liền đóng hộp để được bao lâu?",
    answer: "Hũ chưa mở để được 3–6 tháng tùy loại (in trên nắp). Sau khi mở nên dùng trong 7 ngày, hoặc 30 ngày nếu để ngăn mát.",
  },
  {
    question: "Khô có dùng chất bảo quản không?",
    answer: "Không dùng hàn the, phẩm màu hay chất bảo quản độc hại. Khô được sấy đủ độ ẩm và đóng hũ kín nên tự giữ được lâu.",
  },
  {
    question: "Phí ship và thời gian giao hàng?",
    answer: `Đồng giá 30.000₫, miễn phí cho đơn từ 300.000₫. Nội thành TP.HCM giao trong ngày, tỉnh khác 2–4 ngày. Có COD.`,
  },
  {
    question: "Nhận hàng bị lỗi thì sao?",
    answer: "Đổi mới trong 7 ngày nếu hũ móp, hở nắp hoặc sản phẩm có vấn đề. Chỉ cần chụp ảnh gửi Zalo.",
  },
];

export default async function Home() {
  const [products, stage, video] = await Promise.all([getProducts(), getStage(), getHeroVideo()]);
  const onStage = stageProducts(products, stage.settings);

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${site.url}/san-pham/${p.slug}`,
      name: p.name,
    })),
  } satisfies ItemList & { "@context": string };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: homeFaqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  } satisfies FAQPage & { "@context": string };

  return (
    <>
      <JsonLd data={[itemList, faqLd] as never} />
      {onStage.length > 0 && (
        <ProductStage products={onStage} configs={resolveConfigs(onStage, stage)} settings={stage.settings} />
      )}
      <Marquee settings={stage.settings.marquee} />
      <ProductGrid products={products} />
      <Story />
      {stage.settings.shelf.show ? (
        <ProductShelf products={shelfProducts(products, stage.settings.shelf)} settings={stage.settings.shelf} />
      ) : (
        <VideoShowcase key={video.mp4} src={video.mp4} poster={video.poster} />
      )}
      <GiftCombo />
      <Reviews products={products} />
      <Faq items={homeFaqs} />
      <FinalCta />
    </>
  );
}
