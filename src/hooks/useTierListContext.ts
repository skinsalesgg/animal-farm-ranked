import { createContext, useContext } from "react";

import type { TierDefinition, TierListDefinition } from "../lists/types";
import { getItemMap, getListTiers } from "../lists";

type TierListContextValue = {
  list: TierListDefinition;
  itemMap: Map<string, TierListDefinition["items"][number]>;
  /** The list's tiers, best first. */
  tiers: readonly TierDefinition[];
  tierIds: string[];
};

export const TierListContext = createContext<TierListContextValue | null>(null);

export function useTierListContext() {
  const context = useContext(TierListContext);
  if (!context) {
    throw new Error("useTierListContext must be used within TierListLayout");
  }
  return context;
}

export function createTierListContextValue(
  list: TierListDefinition,
): TierListContextValue {
  return {
    list,
    itemMap: getItemMap(list),
    tiers: getListTiers(list),
    tierIds: getListTiers(list).map((tier) => tier.id),
  };
}
