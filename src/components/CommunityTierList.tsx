import { groupByCommunityTier } from "../lib/aggregate";
import type { AggregatedItem } from "../lib/types";
import { hasWordLabels, tierLabelClass } from "../lib/tiers";
import { useTierListContext } from "../hooks/useTierListContext";

import { TierItemCard } from "./TierItemCard";

type CommunityTierListProps = {
  aggregated: AggregatedItem[];
  submissionCount: number;
};

export function CommunityTierList({
  aggregated,
  submissionCount,
}: CommunityTierListProps) {
  const { list, tiers, tierIds } = useTierListContext();
  const grouped = groupByCommunityTier(aggregated, tierIds);
  const wordLabels = hasWordLabels(tiers);

  if (submissionCount === 0) {
    return (
      <div className="tier-empty">
        <p className="tier-empty-title">No rankings yet</p>
        <p className="tier-empty-copy">Be the first to submit a tier list.</p>
      </div>
    );
  }

  return (
    <div
      className={`tier-board${list.labeledImages ? " tier-board--labeled-images" : ""}${list.wideImages ? " tier-board--wide-images" : ""}`}
    >
      {tiers.map((tier, index) => (
        <div key={tier.id} className="tier-row">
          <div className={tierLabelClass(index, wordLabels)}>{tier.label}</div>
          <div className="tier-dropzone">
            {grouped[tier.id].length > 0 ? (
              grouped[tier.id].map((entry) => (
                <TierItemCard
                  key={entry.item.id}
                  item={entry.item}
                  showMeta
                  hideName={list.labeledImages}
                  score={entry.score}
                  votes={entry.votes}
                  tierVotes={entry.tierVotes}
                />
              ))
            ) : (
              <div className="tier-placeholder">Empty</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
