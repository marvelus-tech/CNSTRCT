import { ImageResponse } from "next/og";
import { FAVICON_APPLE_BACKGROUND, loadHeroComputerDataUrl } from "@/lib/favicon-computer";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Beige hero computer on site card grey — matches the new tab favicon mark. */
export default async function AppleIcon() {
  const computerSrc = await loadHeroComputerDataUrl();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: FAVICON_APPLE_BACKGROUND,
        }}
      >
        {/* 419×480 asset; height-led fit leaves margin on the square canvas. */}
        <img
          src={computerSrc}
          alt=""
          width={140}
          height={160}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size },
  );
}