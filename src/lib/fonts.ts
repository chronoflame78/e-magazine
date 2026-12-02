// Fonts shared by the public site and the admin. Both include Vietnamese glyphs;
// next/font self-hosts them (no Google request at runtime).
import { Be_Vietnam_Pro, Noto_Serif } from "next/font/google";

export const sans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const serif = Noto_Serif({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif",
  display: "swap",
});
