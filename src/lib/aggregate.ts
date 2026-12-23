import {
  assignCommunityTiersByScoreClustering,
  isValidTier,
  tierToScore,
} from "./tiers";
import type {
  AggregatedItem,
  Tier,
  TierBoardState,
  TierItem,
  TierPlacement,
} from "./types";

export function aggregatePlacements(
  placements: TierPlacement[],
  items: TierItem[],
  tierIds: readonly Tier[],
): AggregatedItem[] {
  const lastTier = tierIds[tierIds.length - 1];
  const bySubmission = new Map<string, TierPlacement[]>();

  for (const placement of placements) {
    const group = bySubmission.get(placement.submissionId) ?? [];
    group.push(placement);
    bySubmission.set(placement.submissionId, group);
  }

  const totals = new Map<string, { scoreSum: number; votes: number }>();

  for (const submissionPlacements of bySubmission.values()) {
    for (const placement of submissionPlacements) {
      if (!isValidTier(placement.tier, tierIds)) continue;

      const score = tierToScore(placement.tier, tierIds);
      const current = totals.get(placement.itemId) ?? { scoreSum: 0, votes: 0 };
      current.scoreSum += score;
      current.votes += 1;
      totals.set(placement.itemId, current);
    }
  }

  const aggregated = items.map((item) => {
    const stats = totals.get(item.id);
    const score = stats ? stats.scoreSum / stats.votes : 0;
    const votes = stats?.votes ?? 0;

    return {
      item,
      score,
      votes,
      communityTier: lastTier,
    };
  });

  const tierAssignments = assignCommunityTiersByScoreClustering(
    aggregated
      .filter((entry) => entry.votes > 0)
      .map((entry) => ({ id: entry.item.id, score: entry.score })),
    tierIds,
  );

  for (const entry of aggregated) {
    if (entry.votes > 0) {
      entry.communityTier = tierAssignments.get(entry.item.id) ?? lastTier;
    }
  }

  aggregated.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.votes !== a.votes) return b.votes - a.votes;
    return a.item.name.localeCompare(b.item.name);
  });

  return aggregated;
}

export function groupByCommunityTier(
  aggregated: AggregatedItem[],
  tierIds: readonly Tier[],
): Record<Tier, AggregatedItem[]> {
  const grouped = {} as Record<Tier, AggregatedItem[]>;
  for (const tier of tierIds) {
    grouped[tier] = [];
  }

  for (const entry of aggregated) {
    if (entry.votes > 0 && isValidTier(entry.communityTier, tierIds)) {
      grouped[entry.communityTier].push(entry);
    }
  }

  return grouped;
}

export function placementsToTierState(
  placements: Array<{ tier: Tier; itemId: string }>,
  tierIds: readonly Tier[],
): Record<Tier, string[]> {
  const state = Object.fromEntries(
    tierIds.map((tier) => [tier, [] as string[]]),
  ) as Record<Tier, string[]>;

  // Placements arrive in the voter's order inside each tier; keep it.
  const sorted = placements;
  for (const placement of sorted) {
    if (isValidTier(placement.tier, tierIds)) {
      state[placement.tier].push(placement.itemId);
    }
  }

  return state;
}

export function tierStateToSubmissionPayload(
  state: TierBoardState,
  tierIds: readonly Tier[],
): Array<{ itemId: string; tier: Tier }> {
  return tierIds.flatMap((tier) =>
    (state[tier] ?? []).map((itemId) => ({ itemId, tier })),
  );
}
