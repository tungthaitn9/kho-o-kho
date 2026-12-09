/** "Khô bò sợi sa tế" → "kho-bo-soi-sa-te" (bỏ dấu tiếng Việt, chỉ giữ a-z 0-9 và gạch nối). */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}
