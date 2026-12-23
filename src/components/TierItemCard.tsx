import type { TierItem } from "../lib/types";

type TierItemCardProps = {
  item: TierItem;
  showMeta?: boolean;
  imageOnly?: boolean;
  hideName?: boolean;
  score?: number;
  votes?: number;
  /** Votes for the tier the item is in: shown instead of the average score. */
  tierVotes?: number;
  draggable?: boolean;
  dragging?: boolean;
};

export function TierItemCard({
  item,
  showMeta = false,
  imageOnly = false,
  hideName = false,
  score,
  votes,
  tierVotes,
  draggable = false,
  dragging = false,
}: TierItemCardProps) {
  let voteSummary: string | null = null;
  if (typeof score === "number" && typeof votes === "number") {
    const voteWord = `vote${votes === 1 ? "" : "s"}`;
    voteSummary =
      typeof tierVotes === "number"
        ? `${tierVotes} of ${votes} ${voteWord}`
        : `${score.toFixed(2)} · ${votes} ${voteWord}`;
  }
  const tooltip = voteSummary ? `${item.label} · ${voteSummary}` : item.label;

  // Image-only tiles have no room for text. On draggable cards a plain click
  // still opens a link: the drag sensor needs a few pixels of movement first.
  const links = !imageOnly && item.links?.length ? item.links : null;

  return (
    <div
      className={`tier-item-card${imageOnly ? " tier-item-card--image-only" : ""}${links && !draggable ? " tier-item-card--linked" : ""}${dragging ? " is-dragging" : ""}`}
      title={tooltip}
      data-draggable={draggable ? "true" : undefined}
    >
      <div className="tier-item-image-wrap">
        <img
          src={item.imageUrl}
          alt={item.name}
          className="tier-item-image"
          draggable={false}
        />
      </div>
      {!imageOnly ? (
        showMeta ? (
          <>
            {!hideName ? <p className="tier-item-name">{item.label}</p> : null}
            {voteSummary ? (
              <p className="tier-item-meta">{voteSummary}</p>
            ) : null}
          </>
        ) : (
          <p className="tier-item-name">{item.label}</p>
        )
      ) : null}
      {links ? (
        <p className="tier-item-links">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="tier-item-link"
              draggable={false}
            >
              {link.label}
            </a>
          ))}
        </p>
      ) : null}
    </div>
  );
}

export function TierDragPreview({ item }: { item: TierItem }) {
  return (
    <div className="tier-drag-preview" aria-hidden="true">
      <img
        src={item.imageUrl}
        alt=""
        className="tier-drag-preview-image"
        draggable={false}
      />
    </div>
  );
}

export function TierItemCardById({
  itemId,
  itemMap,
  ...props
}: Omit<TierItemCardProps, "item"> & {
  itemId: string;
  itemMap: Map<string, TierItem>;
}) {
  const item = itemMap.get(itemId);
  if (!item) return null;
  return <TierItemCard item={item} {...props} />;
}
