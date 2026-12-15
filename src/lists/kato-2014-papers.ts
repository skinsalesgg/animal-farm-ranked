import type { TierListDefinition } from "./types";

const KATO_2014_PAPERS: TierListDefinition = {
  id: "kato-2014-papers",
  slug: "kato-2014-papers",
  name: "Katowice 2014 Papers",
  eyebrow: "Katowice 2014 · Paper",
  description:
    "Community tier lists for all 16 Katowice 2014 Paper stickers.",
  rankTitle: "Rank the papers",
  rankLead:
    "Drag each Katowice 2014 Paper sticker into S through F. You don't need to use every tier — unused tiers are ignored on submit.",
  communityTitle: "Katowice 2014 Papers",
  communityLead: "",
  unrankedCopy: (remaining, total) =>
    `Drag all ${total} papers into tiers above (${remaining} remaining)`,
  items: [
    {
      id: "titan_paper",
      name: "Titan",
      label: "Titan",
      imageUrl: "/lists/kato-2014-papers/titan-paper.webp",
      sortOrder: 1,
    },
    {
      id: "ibuypower_paper",
      name: "iBUYPOWER",
      label: "iBUYPOWER",
      imageUrl: "/lists/kato-2014-papers/ibuypower-paper.webp",
      sortOrder: 2,
    },
    {
      id: "reason_paper",
      name: "Reason Gaming",
      label: "Reason Gaming",
      imageUrl: "/lists/kato-2014-papers/reason-paper.webp",
      sortOrder: 3,
    },
    {
      id: "dignitas_paper",
      name: "Team Dignitas",
      label: "Team Dignitas",
      imageUrl: "/lists/kato-2014-papers/dignitas-paper.webp",
      sortOrder: 4,
    },
    {
      id: "fnatic_paper",
      name: "Fnatic",
      label: "Fnatic",
      imageUrl: "/lists/kato-2014-papers/fnatic-paper.webp",
      sortOrder: 5,
    },
    {
      id: "navi_paper",
      name: "Natus Vincere",
      label: "Natus Vincere",
      imageUrl: "/lists/kato-2014-papers/navi-paper.webp",
      sortOrder: 6,
    },
    {
      id: "ldlc_paper",
      name: "Team LDLC.com",
      label: "Team LDLC.com",
      imageUrl: "/lists/kato-2014-papers/ldlc-paper.webp",
      sortOrder: 7,
    },
    {
      id: "voxeminor_paper",
      name: "Vox Eminor",
      label: "Vox Eminor",
      imageUrl: "/lists/kato-2014-papers/voxeminor-paper.webp",
      sortOrder: 8,
    },
    {
      id: "ninjasinpyjamas_paper",
      name: "Ninjas in Pyjamas",
      label: "Ninjas in Pyjamas",
      imageUrl: "/lists/kato-2014-papers/ninjasinpyjamas-paper.webp",
      sortOrder: 9,
    },
    {
      id: "hellraisers_paper",
      name: "HellRaisers",
      label: "HellRaisers",
      imageUrl: "/lists/kato-2014-papers/hellraisers-paper.webp",
      sortOrder: 10,
    },
    {
      id: "mystik_paper",
      name: "Clan-Mystik",
      label: "Clan-Mystik",
      imageUrl: "/lists/kato-2014-papers/mystik-paper.webp",
      sortOrder: 11,
    },
    {
      id: "3dmax_paper",
      name: "3DMAX",
      label: "3DMAX",
      imageUrl: "/lists/kato-2014-papers/3dmax-paper.webp",
      sortOrder: 12,
    },
    {
      id: "complexity_paper",
      name: "compLexity Gaming",
      label: "compLexity Gaming",
      imageUrl: "/lists/kato-2014-papers/complexity-paper.webp",
      sortOrder: 13,
    },
    {
      id: "mousesports_paper",
      name: "mousesports",
      label: "mousesports",
      imageUrl: "/lists/kato-2014-papers/mousesports-paper.webp",
      sortOrder: 14,
    },
    {
      id: "lgb_paper",
      name: "LGB eSports",
      label: "LGB eSports",
      imageUrl: "/lists/kato-2014-papers/lgb-paper.webp",
      sortOrder: 15,
    },
    {
      id: "virtuspro_paper",
      name: "Virtus.Pro",
      label: "Virtus.Pro",
      imageUrl: "/lists/kato-2014-papers/virtuspro-paper.webp",
      sortOrder: 16,
    },
  ],
};

export default KATO_2014_PAPERS;
