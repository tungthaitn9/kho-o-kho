import { Faq } from "@/components/sections/Faq";
import { FinalCta } from "@/components/sections/FinalCta";
import { GiftCombo } from "@/components/sections/GiftCombo";
import { Marquee } from "@/components/sections/Marquee";
import { ProductShelf } from "@/components/sections/ProductShelf";
import { Reviews } from "@/components/sections/Reviews";
import { Story } from "@/components/sections/Story";
import { VideoShowcase } from "@/components/sections/VideoShowcase";
import { ProductStage } from "@/components/stage/ProductStage";
import { zaloHref } from "@/lib/contact";
import type { HomeSectionId, HomeSettings } from "@/lib/home";
import { resolveConfigs, shelfProducts, stageProducts, type StageData } from "@/lib/stage";
import type { Product } from "@/lib/types";

/**
 * Các phần của trang chủ theo thứ tự và ẩn/hiện admin chọn.
 * Dùng chung cho trang chủ thật (máy chủ) và khung xem trước trong admin (trình duyệt) — không dùng gì riêng của máy chủ.
 */
export function HomeSections({
  products,
  stage,
  home = stage.settings.home,
  video,
}: {
  products: Product[];
  stage: StageData;
  /** nội dung đang sửa (khung xem trước); mặc định lấy nội dung đã lưu */
  home?: HomeSettings;
  video: { mp4: string; poster: string };
}) {
  const settings = stage.settings;
  const onStage = stageProducts(products, settings);
  const hidden = new Set(home.hidden);

  const render: Record<HomeSectionId, () => React.ReactNode> = {
    stage: () =>
      onStage.length > 0 && <ProductStage products={onStage} configs={resolveConfigs(onStage, stage)} settings={settings} />,
    marquee: () => <Marquee settings={settings.marquee} />,
    story: () => <Story content={home.story} />,
    showcase: () =>
      settings.shelf.show ? (
        <ProductShelf products={shelfProducts(products, settings.shelf)} settings={settings.shelf} />
      ) : (
        <VideoShowcase key={video.mp4} src={video.mp4} poster={video.poster} />
      ),
    gift: () => <GiftCombo content={home.gift} />,
    reviews: () => <Reviews products={products} title={home.reviews.title} />,
    faq: () => home.faq.items.length > 0 && <Faq items={home.faq.items} title={home.faq.title} />,
    cta: () => <FinalCta content={home.cta} zalo={zaloHref(settings.contact)} />,
  };

  return (
    <>
      {home.order
        .filter((id) => !hidden.has(id))
        .map((id) => (
          // mốc để khung xem trước cuộn tới phần đang sửa
          <div key={id} data-home-section={id}>
            {render[id]()}
          </div>
        ))}
    </>
  );
}
