import { placementsToTierState } from "../lib/aggregate";
import type { Tier } from "../lib/types";
import { hasWordLabels, tierLabelClass } from "../lib/tiers";
import { useTierListContext } from "../hooks/useTierListContext";

import { TierItemCardById } from "./TierItemCard";

type PersonalTierListProps = {
  placements: Array<{ itemId: string; tier: Tier }>;
};

export function PersonalTierList({ placements }: PersonalTierListProps) {
  const { list, itemMap, tiers, tierIds } = useTierListContext();
  const state = placementsToTierState(placements, tierIds);
  const wordLabels = hasWordLabels(tiers);

  return (
    <div
      className={`tier-board${list.labeledImages ? " tier-board--labeled-images" : ""}${list.wideImages ? " tier-board--wide-images" : ""}`}
    >
      {tiers.map((tier, index) => (
        <div key={tier.id} className="tier-row">
          <div className={tierLabelClass(index, wordLabels)}>{tier.label}</div>
          <div className="tier-dropzone">
            {state[tier.id].length > 0 ? (
              state[tier.id].map((itemId) => (
                <TierItemCardById
                  key={itemId}
                  itemId={itemId}
                  itemMap={itemMap}
                  imageOnly={list.labeledImages}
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
