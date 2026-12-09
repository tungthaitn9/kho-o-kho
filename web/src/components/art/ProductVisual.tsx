import Image from "next/image";
import type { Product } from "@/lib/types";
import { JarArt } from "./JarArt";

/** Ảnh sản phẩm: dùng packshot thật nếu có, ngược lại vẽ hũ SVG. */
export function ProductVisual({
  product,
  weight,
  priority,
  sizes = "(max-width: 768px) 70vw, 420px",
  className = "h-full w-full",
}: {
  product: Product;
  weight?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}) {
  if (product.packshot) {
    return (
      <Image
        src={product.packshot}
        alt={`${product.name} — ${product.flavor}`}
        width={600}
        height={800}
        priority={priority}
        sizes={sizes}
        className={`${className} object-contain`}
      />
    );
  }
  return (
    <JarArt
      name={product.name}
      flavor={product.flavor}
      weight={weight ?? product.variants[0]?.label}
      accent={product.accent}
      accentDeep={product.accentDeep}
      shape={product.slug.startsWith("hop-qua") ? "box" : "jar"}
      className={className}
    />
  );
}
