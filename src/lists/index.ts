import kato2014Holos from "./kato-2014-holos";
import kato2014Papers from "./kato-2014-papers";
import cs2RushMaps from "./cs2-rush-maps";
import ak47Skins from "./ak-47-skins";
import m4a4Skins from "./m4a4-skins";
import csfloatSellers from "./csfloat-sellers";
import { DEFAULT_TIERS } from "../lib/tiers";
import type { TierBoardState } from "../lib/types";
import type { TierDefinition, TierListDefinition, TierListItem } from "./types";

/** Add new tier list modules here. */
export const TIER_LISTS: TierListDefinition[] = [
  kato2014Holos,
  kato2014Papers,
  cs2RushMaps,
  ak47Skins,
  m4a4Skins,
  csfloatSellers,
];

const byId = new Map(TIER_LISTS.map((list) => [list.id, list]));
const bySlug = new Map(TIER_LISTS.map((list) => [list.slug, list]));

export function getTierListById(id: string): TierListDefinition | undefined {
  return byId.get(id);
}

export function getTierListBySlug(
  slug: string,
): TierListDefinition | undefined {
  return bySlug.get(slug);
}

export function getItemMap(
  list: TierListDefinition,
): Map<string, TierListItem> {
  return new Map(list.items.map((item) => [item.id, item]));
}

/** The list's tiers, best first. */
export function getListTiers(list: TierListDefinition): readonly TierDefinition[] {
  return list.tiers?.length ? list.tiers : DEFAULT_TIERS;
}

/** The list's tier ids, best first. */
export function getTierIds(list: TierListDefinition): string[] {
  return getListTiers(list).map((tier) => tier.id);
}

/**
 * Why `placedCount` placements can't be submitted for this list, or null if
 * they can. Lists need every item placed unless they allow partial submits.
 */
export function placementCountError(
  list: TierListDefinition,
  placedCount: number,
): string | null {
  const total = list.items.length;
  if (placedCount > total) return "Too many placements.";
  if (list.allowPartial) {
    return placedCount >= 1 ? null : "Place at least one item in a tier.";
  }
  return placedCount === total ? null : "Every item must be placed in a tier.";
}

export function createInitialTierState(list: TierListDefinition): TierBoardState {
  const state = { unranked: list.items.map((item) => item.id) } as TierBoardState;
  for (const id of getTierIds(list)) state[id] = [];
  return state;
}
