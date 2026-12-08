import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const IVORY = "#f7f5f0";
const CHARCOAL = "#252725";
const OLIVE = "#656b58";
const LINE = "#e5e1d9";

/**
 * Loads one weight of a Google font, limited to the letters used, and keeps it cached. Returns null
 * if Google can't be reached, so the card still builds with the default font.
 */
async function loadFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  "use cache";
  cacheLife("max");
  try {
    const query = `family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(`https://fonts.googleapis.com/css2?${query}`)).text();
    const source = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!source) return null;
    const response = await fetch(source);
    return response.ok ? await response.arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** The default share card, used by every page that has no picture of its own. */
export default async function OpengraphImage() {
  const eyebrow = "A FASHION & STYLING JOURNAL";
  const [serif, sans] = await Promise.all([
    loadFont("Cormorant Garamond", 500, `${siteConfig.name}${siteConfig.tagline}`),
    loadFont("DM Sans", 500, eyebrow),
  ]);

  const fonts = [
    ...(serif ? [{ name: "Cormorant", data: serif, weight: 500 as const, style: "normal" as const }] : []),
    ...(sans ? [{ name: "DM Sans", data: sans, weight: 500 as const, style: "normal" as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: IVORY,
          color: CHARCOAL,
          border: `16px solid ${LINE}`,
        }}
      >
        <div style={{ display: "flex", fontFamily: "DM Sans", fontSize: 22, letterSpacing: 6, color: OLIVE }}>{eyebrow}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontFamily: "Cormorant", fontSize: 150, letterSpacing: 18, lineHeight: 1 }}>
            {siteConfig.name}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontFamily: "Cormorant", fontSize: 54, color: CHARCOAL }}>
            {siteConfig.tagline}
          </div>
        </div>
        <div style={{ display: "flex", width: 96, height: 3, background: OLIVE }} />
      </div>
    ),
    { ...size, fonts },
  );
}
