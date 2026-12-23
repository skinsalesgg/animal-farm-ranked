import {
  assignCommunityTiersByScoreClustering,
  isValidTier,
  tierToScore,
} from "./tiers";
import type { TierDefinition } from "../lists/types";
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

/**
 * Community tiers by most votes: each item goes in the tier most people chose,
 * the lower one on a tie, except that a `losesTies` tier only wins outright.
 * Inside a tier, the largest share of votes comes first.
 */
export function aggregateByMostVotes(
  placements: TierPlacement[],
  items: TierItem[],
  tiers: readonly TierDefinition[],
): AggregatedItem[] {
  const tierIds = tiers.map((tier) => tier.id);
  // Later tiers win ties: the ones that lose them first, then best to worst.
  const tieOrder = [
    ...tiers.filter((tier) => tier.losesTies),
    ...tiers.filter((tier) => !tier.losesTies),
  ].map((tier) => tier.id);
  const aggregated = aggregatePlacements(placements, items, tierIds);

  const countsByItem = new Map<string, Map<Tier, number>>();
  for (const { itemId, tier } of placements) {
    const counts = countsByItem.get(itemId) ?? new Map<Tier, number>();
    counts.set(tier, (counts.get(tier) ?? 0) + 1);
    countsByItem.set(itemId, counts);
  }

  for (const entry of aggregated) {
    const counts = countsByItem.get(entry.item.id);
    let tierVotes = 0;
    for (const tier of tieOrder) {
      const count = counts?.get(tier) ?? 0;
      if (count > 0 && count >= tierVotes) {
        entry.communityTier = tier;
        tierVotes = count;
      }
    }
    entry.tierVotes = tierVotes;
  }

  const share = (entry: AggregatedItem) =>
    entry.votes > 0 ? (entry.tierVotes ?? 0) / entry.votes : 0;

  return aggregated.sort(
    (a, b) =>
      share(b) - share(a) ||
      b.votes - a.votes ||
      a.item.name.localeCompare(b.item.name),
  );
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
