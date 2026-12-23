export type TierDefinition = {
  /** Stored with each placement: never change it once a list has submissions. */
  id: string;
  label: string;
  /** With "most-votes", a tie goes to the other tier (e.g. "don't know them"). */
  losesTies?: boolean;
};

export type TierItemLink = {
  label: string;
  href: string;
};

export type TierListItem = {
  id: string;
  name: string;
  label: string;
  imageUrl: string;
  /** Optional external links (e.g. Steam, CSFloat), shown in read-only views. */
  links?: TierItemLink[];
  sortOrder: number;
};

export type TierListDefinition = {
  id: string;
  slug: string;
  name: string;
  eyebrow: string;
  description: string;
  rankTitle: string;
  rankLead: string;
  communityTitle: string;
  communityLead: string;
  unrankedCopy: (remaining: number, total: number) => string;
  /** Item names are printed on the images: hide captions and enlarge tiles. */
  labeledImages?: boolean;
  /** Images are wide (e.g. weapon skins): use wide tiles instead of squares. */
  wideImages?: boolean;
  /** Optional "How to rank" panel shown above the board on the rank page. */
  rankGuide?: {
    intro: string;
    /** What to weigh, in order. */
    criteria: string[];
  };
  /** Let people submit with some items still unranked (at least one placed). */
  allowPartial?: boolean;
  /**
   * How votes pick an item's community tier. "average" (default) scores the
   * tiers as evenly spaced and averages them. "most-votes" takes the tier most
   * people chose, the lower one on a tie (see `losesTies`): for tiers that
   * aren't an even scale.
   */
  communityRule?: "average" | "most-votes";
  /** Tiers from best to worst. Defaults to S through F. */
  tiers?: TierDefinition[];
  items: TierListItem[];
};
