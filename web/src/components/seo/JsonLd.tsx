import type { Thing, WithContext } from "schema-dts";

/** Chèn dữ liệu có cấu trúc schema.org (JSON-LD). */
export function JsonLd<T extends Thing>({ data }: { data: WithContext<T> | WithContext<T>[] }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" để chống chèn thẻ </script>
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
