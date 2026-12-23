/** A tier id, e.g. "S". Each list defines its own tiers (see `src/lib/tiers.ts`). */
export type Tier = string;

export type TierItemLink = {
  label: string;
  href: string;
};

export type TierItem = {
  id: string;
  name: string;
  label: string;
  imageUrl: string;
  /** Optional external links (e.g. Steam, CSFloat), shown in read-only views. */
  links?: TierItemLink[];
  sortOrder: number;
};

export type TierPlacement = {
  submissionId: string;
  itemId: string;
  tier: Tier;
};

export type AggregatedItem = {
  item: TierItem;
  score: number;
  votes: number;
  communityTier: Tier;
  /** Votes for `communityTier`. Only set on lists ranked by most votes. */
  tierVotes?: number;
};

/** Item ids per tier id, plus the unranked pool. */
export type TierBoardState = Record<Tier, string[]> & { unranked: string[] };
