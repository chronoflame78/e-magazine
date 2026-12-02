// The site's one typeface (reading-pages R3): Josefin Sans, as on the reference magazine.
// Vietnamese subset included; next/font self-hosts it (no Google request at runtime).
import { Josefin_Sans } from "next/font/google";

export const sans = Josefin_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-josefin",
  display: "swap",
});
