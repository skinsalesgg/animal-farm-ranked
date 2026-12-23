import { getTierIds } from "../lists";
import type { TierListDefinition } from "../lists/types";

import type { TierBoardState } from "./types";

/** An unfinished ranking kept in the browser so a reload or crash doesn't lose it. */
export type RankProgress = {
  state: TierBoardState;
  displayName: string;
};

const KEY_PREFIX = "afr:rank-progress:";

function storageKey(listId: string) {
  return `${KEY_PREFIX}${listId}`;
}

/**
 * Read saved progress for a list. Items the list no longer has are dropped and
 * new ones go to the unranked pool, so a list edit never breaks a saved board.
 */
export function loadRankProgress(
  list: TierListDefinition,
): RankProgress | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(storageKey(list.id));
  } catch {
    return null;
  }
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<{
      state: Record<string, unknown>;
      displayName: unknown;
    }>;
    const saved = parsed.state ?? {};
    const known = new Set(list.items.map((item) => item.id));
    const placed = new Set<string>();
    const state = {} as TierBoardState;

    // Tiers the list no longer has are skipped, so their items fall back to unranked.
    for (const container of [...getTierIds(list), "unranked"]) {
      const ids = Array.isArray(saved[container]) ? saved[container] : [];
      state[container] = [];
      for (const id of ids) {
        if (typeof id === "string" && known.has(id) && !placed.has(id)) {
          placed.add(id);
          state[container].push(id);
        }
      }
    }
    for (const item of list.items) {
      if (!placed.has(item.id)) state.unranked.push(item.id);
    }

    return {
      state,
      displayName:
        typeof parsed.displayName === "string" ? parsed.displayName : "",
    };
  } catch {
    return null;
  }
}

export function saveRankProgress(listId: string, progress: RankProgress) {
  try {
    localStorage.setItem(storageKey(listId), JSON.stringify(progress));
  } catch {
    // Private mode or full storage: ranking still works, it just isn't kept.
  }
}

export function clearRankProgress(listId: string) {
  try {
    localStorage.removeItem(storageKey(listId));
  } catch {
    // Nothing saved to clear.
  }
}

export function hasPlacements(state: TierBoardState) {
  return Object.entries(state).some(
    ([container, ids]) => container !== "unranked" && ids.length > 0,
  );
}
