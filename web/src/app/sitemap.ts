import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/queries";
import { site } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const latest = products.map((p) => p.updatedAt).sort().at(-1);

  return [
    { url: site.url, lastModified: latest, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/san-pham`, lastModified: latest, changeFrequency: "weekly", priority: 0.9 },
    ...products.map((p) => ({
      url: `${site.url}/san-pham/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${site.url}/chinh-sach-giao-hang`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/chinh-sach-doi-tra`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/lien-he`, changeFrequency: "yearly", priority: 0.4 },
  ];
}
