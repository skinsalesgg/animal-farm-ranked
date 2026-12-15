import type { TierListDefinition } from "../lists/types";

import { TIERS, type Tier, type TierItem } from "./types";

const TIER_COLORS: Record<Tier, { bg: string; fg: string }> = {
  S: { bg: "#c0392b", fg: "#fff" },
  A: { bg: "#d35400", fg: "#fff" },
  B: { bg: "#d4ac0d", fg: "#111" },
  C: { bg: "#82c91e", fg: "#111" },
  D: { bg: "#339af0", fg: "#111" },
  E: { bg: "#845ef7", fg: "#fff" },
  F: { bg: "#495057", fg: "#fff" },
};

const PAGE_BG = "#0d0c0a";
const ROW_BG = "#131110";
const TEXT = "#ebe7e0";
const MUTED = "#8f897f";
const FONT = '"IBM Plex Sans Variable", "IBM Plex Sans", system-ui, sans-serif';

const WIDTH = 1200;
const PAD = 32;
const LABEL_W = 96;
const GAP = 6;
const ROW_GAP = 4;

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Draw `img` inside the box, keeping its aspect ratio. */
function drawContained(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

/** Render the placed tiers as a PNG. Unranked items are left out. */
export async function renderTierListImage(options: {
  list: TierListDefinition;
  tiers: Record<Tier, string[]>;
  itemMap: Map<string, TierItem>;
  title: string;
}): Promise<Blob> {
  const { list, tiers, itemMap, title } = options;
  const wide = Boolean(list.wideImages);
  const tileW = wide ? 128 : 112;
  const tileH = wide ? 96 : 112;
  const perRow = Math.max(
    1,
    Math.floor((WIDTH - PAD * 2 - LABEL_W - GAP) / (tileW + GAP)),
  );

  const ids = TIERS.flatMap((tier) => tiers[tier]);
  const images = new Map<string, HTMLImageElement | null>();
  await Promise.all([
    document.fonts?.ready,
    ...ids.map(async (id) => {
      const item = itemMap.get(id);
      images.set(id, item ? await loadImage(item.imageUrl) : null);
    }),
  ]);

  const rowHeights = TIERS.map((tier) => {
    const lines = Math.max(1, Math.ceil(tiers[tier].length / perRow));
    return lines * tileH + (lines - 1) * GAP + GAP * 2;
  });
  const headerH = 88;
  const footerH = 48;
  const height =
    PAD +
    headerH +
    rowHeights.reduce((sum, h) => sum + h, 0) +
    ROW_GAP * (TIERS.length - 1) +
    footerH;

  const ratio = 2;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.scale(ratio, ratio);

  ctx.fillStyle = PAGE_BG;
  ctx.fillRect(0, 0, WIDTH, height);

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = TEXT;
  ctx.font = `600 30px ${FONT}`;
  ctx.fillText(list.name, PAD, PAD + 30);
  ctx.fillStyle = MUTED;
  ctx.font = `400 18px ${FONT}`;
  ctx.fillText(title, PAD, PAD + 60);

  let y = PAD + headerH;
  TIERS.forEach((tier, index) => {
    const rowH = rowHeights[index];
    const color = TIER_COLORS[tier];

    ctx.fillStyle = color.bg;
    ctx.fillRect(PAD, y, LABEL_W, rowH);
    ctx.fillStyle = color.fg;
    ctx.font = `700 36px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tier, PAD + LABEL_W / 2, y + rowH / 2);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    ctx.fillStyle = ROW_BG;
    ctx.fillRect(PAD + LABEL_W, y, WIDTH - PAD * 2 - LABEL_W, rowH);

    tiers[tier].forEach((id, position) => {
      const col = position % perRow;
      const line = Math.floor(position / perRow);
      const x = PAD + LABEL_W + GAP + col * (tileW + GAP);
      const ty = y + GAP + line * (tileH + GAP);
      const img = images.get(id);
      if (img) {
        drawContained(ctx, img, x, ty, tileW, tileH);
      } else {
        // Image failed to load: show the name so the slot isn't blank.
        ctx.fillStyle = MUTED;
        ctx.font = `500 13px ${FONT}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          itemMap.get(id)?.label ?? id,
          x + tileW / 2,
          ty + tileH / 2,
          tileW - 8,
        );
        ctx.textAlign = "left";
        ctx.textBaseline = "alphabetic";
      }
    });

    y += rowH + ROW_GAP;
  });

  ctx.fillStyle = MUTED;
  ctx.font = `400 15px ${FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(window.location.host, WIDTH - PAD, height - 18);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not create the image.")),
      "image/png",
    );
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function imageFilename(listSlug: string, name: string) {
  const who = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${listSlug}${who ? `-${who}` : ""}.png`;
}
