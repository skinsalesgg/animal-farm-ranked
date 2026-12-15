import type { TierListDefinition } from "./types";

const KATO_2014_HOLOS: TierListDefinition = {
  id: "kato-2014-holos",
  slug: "kato-2014-holos",
  name: "Katowice 2014 Holos",
  eyebrow: "Katowice 2014 · Holo",
  description:
    "Community tier lists for all 16 Katowice 2014 Holo stickers.",
  rankTitle: "Rank the holos",
  rankLead:
    "Drag each Katowice 2014 Holo sticker into S through F. You don't need to use every tier — unused tiers are ignored on submit.",
  communityTitle: "Katowice 2014 Holos",
  communityLead: "",
  unrankedCopy: (remaining, total) =>
    `Drag all ${total} holos into tiers above (${remaining} remaining)`,
  items: [
    {
      id: "titan_holo",
      name: "Titan (Holo)",
      label: "Titan",
      imageUrl: "/lists/kato-2014-holos/titan-holo.webp",
      sortOrder: 1,
    },
    {
      id: "ibuypower_holo",
      name: "iBUYPOWER (Holo)",
      label: "iBUYPOWER",
      imageUrl: "/lists/kato-2014-holos/ibuypower-holo.webp",
      sortOrder: 2,
    },
    {
      id: "reason_holo",
      name: "Reason Gaming (Holo)",
      label: "Reason Gaming",
      imageUrl: "/lists/kato-2014-holos/reason-holo.webp",
      sortOrder: 3,
    },
    {
      id: "dignitas_holo",
      name: "Team Dignitas (Holo)",
      label: "Team Dignitas",
      imageUrl: "/lists/kato-2014-holos/dignitas-holo.webp",
      sortOrder: 4,
    },
    {
      id: "fnatic_holo",
      name: "Fnatic (Holo)",
      label: "Fnatic",
      imageUrl: "/lists/kato-2014-holos/fnatic-holo.webp",
      sortOrder: 5,
    },
    {
      id: "navi_holo",
      name: "Natus Vincere (Holo)",
      label: "Natus Vincere",
      imageUrl: "/lists/kato-2014-holos/navi-holo.webp",
      sortOrder: 6,
    },
    {
      id: "ldlc_holo",
      name: "Team LDLC.com (Holo)",
      label: "Team LDLC.com",
      imageUrl: "/lists/kato-2014-holos/ldlc-holo.webp",
      sortOrder: 7,
    },
    {
      id: "voxeminor_holo",
      name: "Vox Eminor (Holo)",
      label: "Vox Eminor",
      imageUrl: "/lists/kato-2014-holos/voxeminor-holo.webp",
      sortOrder: 8,
    },
    {
      id: "ninjasinpyjamas_holo",
      name: "Ninjas in Pyjamas (Holo)",
      label: "Ninjas in Pyjamas",
      imageUrl: "/lists/kato-2014-holos/ninjasinpyjamas-holo.webp",
      sortOrder: 9,
    },
    {
      id: "hellraisers_holo",
      name: "HellRaisers (Holo)",
      label: "HellRaisers",
      imageUrl: "/lists/kato-2014-holos/hellraisers-holo.webp",
      sortOrder: 10,
    },
    {
      id: "mystik_holo",
      name: "Clan-Mystik (Holo)",
      label: "Clan-Mystik",
      imageUrl: "/lists/kato-2014-holos/mystik-holo.webp",
      sortOrder: 11,
    },
    {
      id: "3dmax_holo",
      name: "3DMAX (Holo)",
      label: "3DMAX",
      imageUrl: "/lists/kato-2014-holos/3dmax-holo.webp",
      sortOrder: 12,
    },
    {
      id: "complexity_holo",
      name: "compLexity Gaming (Holo)",
      label: "compLexity Gaming",
      imageUrl: "/lists/kato-2014-holos/complexity-holo.webp",
      sortOrder: 13,
    },
    {
      id: "mousesports_holo",
      name: "mousesports (Holo)",
      label: "mousesports",
      imageUrl: "/lists/kato-2014-holos/mousesports-holo.webp",
      sortOrder: 14,
    },
    {
      id: "lgb_holo",
      name: "LGB eSports (Holo)",
      label: "LGB eSports",
      imageUrl: "/lists/kato-2014-holos/lgb-holo.webp",
      sortOrder: 15,
    },
    {
      id: "virtuspro_holo",
      name: "Virtus.Pro (Holo)",
      label: "Virtus.Pro",
      imageUrl: "/lists/kato-2014-holos/virtuspro-holo.webp",
      sortOrder: 16,
    },
  ],
};

export default KATO_2014_HOLOS;
