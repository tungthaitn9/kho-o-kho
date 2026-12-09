import { loadFont } from "@remotion/google-fonts/BeVietnamPro";

/** Nạp phông Be Vietnam Pro (giống web) — video xuất trên Mac hay máy GitHub (Linux) đều như nhau. */
export const { fontFamily } = loadFont("normal", { weights: ["400", "500", "700", "800"], subsets: ["vietnamese", "latin"] });
