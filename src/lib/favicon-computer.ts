import { readFile } from "node:fs/promises";
import path from "node:path";

/** Matches :root --card in globals.css — Apple touch icon backdrop. */
export const FAVICON_APPLE_BACKGROUND = "#f5f5f7";

const heroComputerWebp = path.join(process.cwd(), "public/brand/hero-computer.webp");

/** hero-computer.webp as a data URL for next/og ImageResponse. */
export async function loadHeroComputerDataUrl(): Promise<string> {
  const bytes = await readFile(heroComputerWebp);
  return `data:image/webp;base64,${bytes.toString("base64")}`;
}