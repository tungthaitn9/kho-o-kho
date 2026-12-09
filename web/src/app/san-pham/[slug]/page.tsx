import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { BreadcrumbList, FAQPage, Product as ProductLd } from "schema-dts";
import { AccentSetter } from "@/components/product/AccentSetter";
import { BuyBox } from "@/components/product/BuyBox";
import { HeroVisual } from "@/components/product/HeroVisual";
import { InfoTabs } from "@/components/product/InfoTabs";
import { ProductGallery } from "@/components/product/ProductGallery";
import { Faq } from "@/components/sections/Faq";
import { ProductGrid } from "@/components/sections/ProductGrid";
import { JsonLd } from "@/components/seo/JsonLd";
import { SpiceMeter } from "@/components/ui/SpiceMeter";
import { averageRating } from "@/lib/product-utils";
import { getProductBySlug, getProducts } from "@/lib/queries";
import { site } from "@/lib/site";

// Toàn bộ trang (màu, nội dung, ảnh) phụ thuộc slug, nên không có "App Shell" chung để dùng lại.
// Mọi slug đều đã prerender tĩnh qua generateStaticParams; điều hướng chờ HTML của trang
// để hũ kịp "bay" (view transition) từ landing sang.
export const instant = false;

export async function generateStaticParams() {
  const products = await getProducts();
  // Cache Components không cho trả mảng rỗng: admin ẩn hết sản phẩm → dùng slug giữ chỗ (trang trả 404)
  if (!products.length) return [{ slug: "__chua-co-san-pham__" }];
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/san-pham/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) return { title: "Không tìm thấy sản phẩm" };
  const v = p.variants[0];
  return {
    title: `${p.name} ${v?.label ?? ""} — ${p.flavor}`,
    description: p.shortDesc,
    keywords: p.keywords,
    alternates: { canonical: `/san-pham/${p.slug}` },
    openGraph: {
      type: "website",
      title: `${p.name} — ${p.flavor}`,
      description: p.shortDesc,
      url: `/san-pham/${p.slug}`,
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/san-pham/[slug]">) {
  const { slug } = await params;
  const [p, all] = await Promise.all([getProductBySlug(slug), getProducts()]);
  if (!p) notFound();

  const url = `${site.url}/san-pham/${p.slug}`;
  const related = all.filter((x) => x.slug !== p.slug).slice(0, 3);
  const rating = averageRating(p);

  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.shortDesc,
    image: [...(p.packshot ? [p.packshot] : []), ...(p.images ?? []).map((i) => i.url), `${url}/opengraph-image`],
    sku: p.variants[0]?.sku,
    brand: { "@type": "Brand", name: site.name },
    category: "Thực phẩm > Đồ ăn vặt > Khô ăn liền",
    offers: p.variants.map((v) => ({
      "@type": "Offer" as const,
      sku: v.sku,
      name: `${p.name} ${v.label}`,
      url,
      price: v.price,
      priceCurrency: "VND",
      availability: "https://schema.org/InStock" as const,
      itemCondition: "https://schema.org/NewCondition" as const,
      shippingDetails: {
        "@type": "OfferShippingDetails" as const,
        shippingRate: { "@type": "MonetaryAmount" as const, value: site.shippingFee, currency: "VND" },
        shippingDestination: { "@type": "DefinedRegion" as const, addressCountry: "VN" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime" as const,
          handlingTime: { "@type": "QuantitativeValue" as const, minValue: 0, maxValue: 1, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue" as const, minValue: 1, maxValue: 4, unitCode: "DAY" },
        },
      },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy" as const,
        applicableCountry: "VN",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow" as const,
        merchantReturnDays: 7,
      },
    })),
    // Chỉ khai báo đánh giá khi là đánh giá thật từ DB (tránh bị Google phạt)
    ...(p.reviewsVerified && p.reviews.length
      ? {
          aggregateRating: {
            "@type": "AggregateRating" as const,
            ratingValue: rating.toFixed(1),
            reviewCount: p.reviews.length,
          },
          review: p.reviews.slice(0, 5).map((r) => ({
            "@type": "Review" as const,
            author: { "@type": "Person" as const, name: r.author },
            reviewRating: { "@type": "Rating" as const, ratingValue: r.rating, bestRating: 5 },
            reviewBody: r.content,
            datePublished: r.date,
          })),
        }
      : {}),
  } satisfies ProductLd & { "@context": string };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Trang chủ", item: site.url },
      { "@type": "ListItem", position: 2, name: "Sản phẩm", item: `${site.url}/san-pham` },
      { "@type": "ListItem", position: 3, name: p.name, item: url },
    ],
  } satisfies BreadcrumbList & { "@context": string };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: p.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  } satisfies FAQPage & { "@context": string };

  return (
    <>
      <JsonLd data={[productLd, breadcrumbLd, faqLd] as never} />
      <AccentSetter accent={p.accent} accentDeep={p.accentDeep} />

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-24 md:px-8 md:pt-28">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-cream/60">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-cream">Trang chủ</Link></li>
            <li aria-hidden>›</li>
            <li><Link href="/san-pham" className="hover:text-cream">Sản phẩm</Link></li>
            <li aria-hidden>›</li>
            <li aria-current="page" className="text-cream">{p.name}</li>
          </ol>
        </nav>

        <div className="grid gap-10 md:grid-cols-2 md:gap-14">
          <div className="min-w-0 md:sticky md:top-24 md:self-start">
            <HeroVisual product={p} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              {p.badge && <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">{p.badge}</span>}
              <SpiceMeter level={p.spiceLevel} />
              {p.reviews.length > 0 && (
                <span className="text-sm text-cream/70">
                  <span className="text-[#F2B705]">★</span> {rating.toFixed(1)} ({p.reviews.length} đánh giá)
                </span>
              )}
            </div>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[0.95] tracking-tight md:text-6xl">{p.name}</h1>
            <p className="mt-3 text-xl font-semibold text-accent transition-colors duration-700">{p.flavor}</p>
            <p className="mt-4 text-cream/75">{p.shortDesc}</p>

            <div className="mt-8">
              <BuyBox product={p} />
            </div>

            <ul className="mt-8 grid grid-cols-3 gap-3 text-center text-xs text-cream/70">
              <li className="rounded-2xl border border-cream/10 p-3">🚚<br />Ship toàn quốc</li>
              <li className="rounded-2xl border border-cream/10 p-3">💵<br />Thanh toán COD</li>
              <li className="rounded-2xl border border-cream/10 p-3">↩︎<br />Đổi trả 7 ngày</li>
            </ul>

            <div className="mt-10">
              <InfoTabs
                tabs={[
                  {
                    id: "mo-ta",
                    label: "Mô tả",
                    content: (
                      <div className="space-y-4 text-cream/80">
                        <h2 className="font-display text-2xl font-bold text-cream">Vì sao nên thử {p.name.toLowerCase()}?</h2>
                        {p.description.map((d, i) => <p key={i}>{d}</p>)}
                        <p>
                          <strong className="text-cream">Ngon nhất khi ăn kèm:</strong> {p.pairing.join(", ")}.
                        </p>
                      </div>
                    ),
                  },
                  {
                    id: "thanh-phan",
                    label: "Thành phần & dinh dưỡng",
                    content: (
                      <div className="text-cream/80">
                        <h2 className="font-display text-2xl font-bold text-cream">Thành phần</h2>
                        <p className="mt-2">{p.ingredients}</p>
                        <table className="mt-6 w-full text-left text-sm">
                          <caption className="sr-only">Giá trị dinh dưỡng tham khảo</caption>
                          <tbody>
                            {p.nutrition.map((n) => (
                              <tr key={n.label} className="border-b border-cream/10">
                                <th scope="row" className="py-3 font-medium">{n.label}</th>
                                <td className="py-3 text-right">{n.value}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ),
                  },
                  {
                    id: "bao-quan",
                    label: "Bảo quản",
                    content: (
                      <div className="space-y-2 text-cream/80">
                        <h2 className="font-display text-2xl font-bold text-cream">Hướng dẫn bảo quản</h2>
                        <p>{p.storage}</p>
                        <p>Hạn sử dụng: {p.shelfLifeDays} ngày kể từ ngày sản xuất (in trên nắp hũ).</p>
                      </div>
                    ),
                  },
                  {
                    id: "danh-gia",
                    label: `Đánh giá (${p.reviews.length})`,
                    content: p.reviews.length ? (
                      <ul className="space-y-4">
                        {p.reviews.map((r, i) => (
                          <li key={i} className="rounded-2xl border border-cream/10 p-5">
                            <p className="text-[#F2B705]">{"★".repeat(r.rating)}</p>
                            <p className="mt-2 text-cream/85">{r.content}</p>
                            <p className="mt-2 text-sm text-cream/50">{r.author} · {r.date}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-cream/60">Chưa có đánh giá. Hãy là người đầu tiên!</p>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      <ProductGallery images={p.images ?? []} name={p.name} />
      <Faq items={p.faqs} title={`Hỏi đáp về ${p.name.toLowerCase()}`} />
      <ProductGrid products={related} title="Ăn kèm ngon với" />
      {/* chừa chỗ cho thanh mua dính đáy trên mobile */}
      <div aria-hidden className="h-20 md:hidden" />
    </>
  );
}
