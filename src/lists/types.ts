export type TierListItem = {
  id: string;
  name: string;
  label: string;
  imageUrl: string;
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
  items: TierListItem[];
};
