import type { FAQPage, ItemList } from "schema-dts";
import { HomeSections } from "@/components/sections/HomeSections";
import { getHeroVideo } from "@/lib/hero-video";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProducts, getStage } from "@/lib/queries";
import { site } from "@/lib/site";

export default async function Home() {
  const [products, stage, video] = await Promise.all([getProducts(), getStage(), getHeroVideo()]);
  const home = stage.settings.home;
  const faqs = home.hidden.includes("faq") ? [] : home.faq.items;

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
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  } satisfies FAQPage & { "@context": string };

  return (
    <>
      <JsonLd data={(faqs.length ? [itemList, faqLd] : [itemList]) as never} />
      <HomeSections products={products} stage={stage} video={video} />
    </>
  );
}
