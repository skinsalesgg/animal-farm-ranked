import { useDroppable } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";

import { tierLabelClass } from "../lib/tiers";
import type { TierItem } from "../lib/types";
import type { TierDefinition } from "../lists/types";

import { SortableTierItemCard } from "./SortableTierItemCard";

type TierRowProps = {
  tier: TierDefinition;
  /** Position in the list's tiers, best first: picks the label color. */
  index: number;
  /** The list uses word labels: style every label the same way. */
  wordLabels: boolean;
  itemIds: string[];
  itemMap: Map<string, TierItem>;
};

export function TierRow({
  tier,
  index,
  wordLabels,
  itemIds,
  itemMap,
}: TierRowProps) {
  const { setNodeRef, isOver } = useDroppable({ id: tier.id });

  return (
    <div className={`tier-row${isOver ? " is-over" : ""}`}>
      <div className={tierLabelClass(index, wordLabels)}>{tier.label}</div>
      <SortableContext items={itemIds} strategy={rectSortingStrategy}>
        <div ref={setNodeRef} className="tier-dropzone">
          {itemIds.length > 0 ? (
            itemIds.map((itemId) => (
              <SortableTierItemCard
                key={itemId}
                itemId={itemId}
                itemMap={itemMap}
                imageOnly
              />
            ))
          ) : (
            <div className="tier-placeholder">Drop items here</div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}
