import { useState } from "react";

import {
  downloadBlob,
  imageFilename,
  renderTierListImage,
} from "../lib/exportImage";
import type { Tier } from "../lib/types";
import { useTierListContext } from "../hooks/useTierListContext";

type ExportImageButtonProps = {
  tiers: Record<Tier, string[]>;
  /** Shown under the list name in the image, and used in the file name. */
  name: string;
  className?: string;
  disabled?: boolean;
};

export function ExportImageButton({
  tiers,
  name,
  className = "tier-btn tier-btn-ghost",
  disabled = false,
}: ExportImageButtonProps) {
  const { list, itemMap } = useTierListContext();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function handleClick() {
    setBusy(true);
    setFailed(false);
    try {
      const blob = await renderTierListImage({
        list,
        tiers,
        itemMap,
        title: name.trim() || "My tier list",
      });
      downloadBlob(blob, imageFilename(list.slug, name));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled || busy}
      className={className}
    >
      {busy ? "Saving image…" : failed ? "Couldn't save, try again" : "Save as image"}
    </button>
  );
}
