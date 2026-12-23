import type { TierDefinition } from "../lists/types";

import type { Tier } from "./types";

/** The tiers every list uses unless it defines its own. */
export const DEFAULT_TIERS: readonly TierDefinition[] = [
  { id: "S", label: "S" },
  { id: "A", label: "A" },
  { id: "B", label: "B" },
  { id: "C", label: "C" },
  { id: "D", label: "D" },
  { id: "E", label: "E" },
  { id: "F", label: "F" },
];

/** Label colors by position, best first. Lists with more tiers reuse the last. */
export const TIER_COLORS: readonly { bg: string; fg: string }[] = [
  { bg: "#c0392b", fg: "#fff" },
  { bg: "#d35400", fg: "#fff" },
  { bg: "#d4ac0d", fg: "#111" },
  { bg: "#82c91e", fg: "#111" },
  { bg: "#339af0", fg: "#111" },
  { bg: "#845ef7", fg: "#fff" },
  { bg: "#495057", fg: "#fff" },
  { bg: "#d6336c", fg: "#fff" },
];

export function tierColor(index: number) {
  return TIER_COLORS[Math.min(index, TIER_COLORS.length - 1)];
}

/** Whether a list's labels are words ("BAN THEM") rather than letters. */
export function hasWordLabels(tiers: readonly TierDefinition[]) {
  return tiers.some((tier) => tier.label.length > 2);
}

/**
 * Classes for a tier label at this position (see `.tier-label--N`). Word labels
 * apply to the whole list, so a lone letter like "S" matches its neighbours.
 */
export function tierLabelClass(index: number, wordLabels: boolean) {
  const position = Math.min(index, TIER_COLORS.length - 1);
  return `tier-label tier-label--${position}${wordLabels ? " tier-label--long" : ""}`;
}

export function isValidTier(
  value: string,
  tierIds: readonly Tier[],
): value is Tier {
  return tierIds.includes(value);
}

/** Best tier scores highest: with n tiers, the first is n and the last is 1. */
export function tierToScore(tier: Tier, tierIds: readonly Tier[]): number {
  const index = tierIds.indexOf(tier);
  return index === -1 ? 0 : tierIds.length - index;
}

/**
 * Map a community mean score (1 … number of tiers) back to the nearest tier.
 * Scores come from averaging the tier labels voters actually chose.
 */
export function scoreToTier(score: number, tierIds: readonly Tier[]): Tier {
  const index = Math.ceil(tierIds.length - score - 0.5);
  return tierIds[Math.max(0, Math.min(tierIds.length - 1, index))];
}

type ScoredItem = { id: string; score: number };

function nearestCentroidIndex(value: number, centroids: number[]): number {
  let bestIndex = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (let index = 0; index < centroids.length; index += 1) {
    const distance = Math.abs(value - centroids[index]);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }

  return bestIndex;
}

function initializeCentroids(values: number[], k: number): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  const centroids: number[] = [];

  for (let index = 0; index < k; index += 1) {
    const position = Math.min(
      sorted.length - 1,
      Math.floor(((index + 0.5) / k) * sorted.length),
    );
    centroids.push(sorted[position] ?? sorted[sorted.length - 1]);
  }

  return centroids;
}

function kMeans1D(values: number[], k: number): number[] {
  if (values.length === 0) {
    return [];
  }

  if (values.length <= k) {
    return [...values].sort((a, b) => b - a);
  }

  let centroids = initializeCentroids(values, k);

  for (let iteration = 0; iteration < 50; iteration += 1) {
    const groups = Array.from({ length: k }, () => [] as number[]);

    for (const value of values) {
      groups[nearestCentroidIndex(value, centroids)].push(value);
    }

    let changed = false;
    for (let index = 0; index < k; index += 1) {
      if (groups[index].length === 0) {
        const replacement = values.reduce((best, value) =>
          Math.abs(value - centroids[index]) > Math.abs(best - centroids[index])
            ? value
            : best,
        values[0]);
        if (replacement !== centroids[index]) {
          changed = true;
        }
        centroids[index] = replacement;
        continue;
      }

      const mean =
        groups[index].reduce((sum, value) => sum + value, 0) /
        groups[index].length;

      if (Math.abs(mean - centroids[index]) > 1e-9) {
        changed = true;
      }
      centroids[index] = mean;
    }

    if (!changed) {
      break;
    }
  }

  return centroids;
}

function sortCentroidsByScore(centroids: number[]) {
  return centroids
    .map((centroid, index) => ({ index, centroid }))
    .sort((a, b) => b.centroid - a.centroid || a.index - b.index);
}

/**
 * Cluster community mean scores with k-means (k = number of tiers), then label
 * each cluster with a tier from highest to lowest centroid.
 */
export function assignCommunityTiersByScoreClustering(
  items: ScoredItem[],
  tierIds: readonly Tier[],
): Map<string, Tier> {
  const lastTier = tierIds[tierIds.length - 1];
  const tiers = new Map<string, Tier>();
  const scored = items.filter((item) => item.score > 0);

  if (scored.length === 0) {
    return tiers;
  }

  if (scored.length === 1) {
    tiers.set(scored[0].id, tierIds[0]);
    return tiers;
  }

  if (scored.length <= 3) {
    for (const item of scored) {
      tiers.set(item.id, scoreToTier(item.score, tierIds));
    }
    return tiers;
  }

  const clusterCount = Math.min(tierIds.length, scored.length);
  const values = scored.map((item) => item.score);
  const centroids = kMeans1D(values, clusterCount);
  const ranked = sortCentroidsByScore(centroids);
  const tierByCluster = new Map(
    ranked.map((entry, rank) => [entry.index, tierIds[rank] ?? lastTier]),
  );

  for (const item of scored) {
    const clusterIndex = nearestCentroidIndex(item.score, centroids);
    tiers.set(item.id, tierByCluster.get(clusterIndex) ?? lastTier);
  }

  return tiers;
}

/**
 * Map a user's used tiers onto a 1–n scale based on relative rank, not absolute label.
 * Used when comparing lists that skip tiers; not used for community aggregation.
 */
export function normalizedScoresForSubmission(
  placements: { tier: string; itemId: string }[],
  tierIds: readonly Tier[],
): Map<string, number> {
  const maxScore = tierIds.length;
  const validPlacements = placements.filter((p) => isValidTier(p.tier, tierIds));
  const usedTiers = tierIds.filter((tier) =>
    validPlacements.some((placement) => placement.tier === tier),
  );

  const scores = new Map<string, number>();
  if (usedTiers.length === 0) return scores;

  const scoreByTier = new Map<Tier, number>();

  if (usedTiers.length === 1) {
    scoreByTier.set(usedTiers[0], (maxScore + 1) / 2);
  } else {
    usedTiers.forEach((tier, index) => {
      const score =
        maxScore - (index / (usedTiers.length - 1)) * (maxScore - 1);
      scoreByTier.set(tier, score);
    });
  }

  for (const placement of validPlacements) {
    const score = scoreByTier.get(placement.tier);
    if (score !== undefined) {
      scores.set(placement.itemId, score);
    }
  }

  return scores;
}
