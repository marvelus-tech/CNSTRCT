import { Instrument_Serif } from "next/font/google";
import { BOTNIST_WORDMARK_FONT_FAMILY_NAME } from "@/lib/botnist-wordmark-font.constants";

/**
 * BOTNIST display wordmark face — matches marvelus-tech/botnist
 * (`--font-display` = Instrument Serif + italic on BrandLockup).
 */
export const botnistWordmarkFont = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

export { BOTNIST_WORDMARK_FONT_FAMILY_NAME };
export const BOTNIST_WORDMARK_FONT_FAMILY = botnistWordmarkFont.style.fontFamily;