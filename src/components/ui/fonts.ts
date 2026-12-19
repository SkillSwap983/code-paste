import { Plus_Jakarta_Sans } from "next/font/google";

/** Fonte da marca. Aplique `jakarta.variable` no <html> do layout raiz. */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});
