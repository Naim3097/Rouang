import type { Image } from "@/lib/content/schema";

/**
 * Brand-kit imagery used for atmosphere while project photography is outstanding.
 * Every entry is `provisional`: the licence for these images has not been confirmed, so the
 * content layer drops them from production and they are never used on a project page.
 */
export const brandImagery = {
  concreteFacade: {
    src: "/images/brand-kit/concrete-facade.jpg",
    alt: "Stacked concrete volumes in low light, seen from below",
    width: 2000,
    height: 1121,
    provisional: true,
  },
  horizonWall: {
    src: "/images/brand-kit/horizon-wall.jpg",
    alt: "A dark plaster wall meeting a pale floor where daylight falls",
    width: 2000,
    height: 1143,
    provisional: true,
  },
  curvedFacade: {
    src: "/images/brand-kit/curved-facade.jpg",
    alt: "White curved floor plates of a building against a bright sky",
    width: 2000,
    height: 1333,
    provisional: true,
  },
} satisfies Record<string, Image>;

/**
 * Temporary photographs from Unsplash (free to use under the Unsplash licence), standing in where
 * the studio has no photograph of its own yet: the client's brief of 23 November 2026 asked for
 * them so the redesigned layouts could be judged with real pictures in place. None of them shows a
 * ROUANG project, so none is ever captioned or described as one.
 *
 * They are `provisional`, so publicImage() drops them from production, and scripts/launch-check.mjs
 * blocks a production build while any is still referenced. Replace each with the studio's own
 * photograph, then delete its entry. The source is the Unsplash CDN, capped at 2400 px wide;
 * next/image optimises it like a local file (images.remotePatterns in next.config.ts).
 */
/**
 * The client chose to keep the stock photographs for now (17 Dec 2026), so they also show on the public
 * site and the launch check lists them as a warning. None may be captioned as ROUANG's work. Set this to
 * false to have production drop them again. The two stand-in portraits stay barred whatever it says: a
 * stranger's face must never appear under a founder's name.
 */
export const STOCK_PHOTOS_ACCEPTED = true;

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?fm=jpg&q=80&w=2400&fit=max`;

export const placeholderImagery = {
  // Services: Capabilities (the large panel, then one picture per capability)
  capabilitiesLead: {
    src: unsplash("1512972972907-6d71529c5e92"),
    alt: "A quiet room with a long timber bench, low cushions and a round window in soft daylight",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/SoNaNOFT974",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  capabilityDesignBuild: {
    src: unsplash("1501619438411-47314d5a0580"),
    alt: "Timber slats lining a curved interior, lit warmly from above",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/iOMSkywIHtI",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  capabilityRenovation: {
    src: unsplash("1502005097973-6a7082348e28"),
    alt: "A long galley kitchen in pale timber, opening onto a garden",
    width: 2400,
    height: 3600,
    credit: "Unsplash, unsplash.com/photos/AQl-J19ocWE",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  capabilityNewBuild: {
    src: unsplash("1558455322-911adf441b5a"),
    alt: "A skylight framing the sky above a white wall",
    width: 2400,
    height: 3200,
    credit: "Unsplash, unsplash.com/photos/KqAN5HRBgDk",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  // Services: who we work with
  forHomes: {
    src: unsplash("1605774337664-7a846e9cdf17"),
    alt: "A living room with a grey sofa, a timber coffee table and a tall plant",
    width: 2400,
    height: 1800,
    credit: "Unsplash, unsplash.com/photos/77JACslA8G0",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  forBusinesses: {
    src: unsplash("1544031064-9de80864ade5"),
    alt: "A café with timber tables and chairs in a white room",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/k6w8miMpfUI",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  // About
  drawingByHand: {
    src: unsplash("1503387762-592deb58ef4e"),
    alt: "A drawing being made by hand at a timber desk, with a scale rule and a roll of paper",
    width: 2400,
    height: 1350,
    credit: "Unsplash, unsplash.com/photos/HtBlQdxfG9k",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  // Service pages, one each
  serviceDesignBuild: {
    src: unsplash("1542621334-a254cf47733d"),
    alt: "A pencil resting on a construction drawing beside a scale rule",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/fteR0e2BzKo",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  serviceRenovation: {
    src: unsplash("1666003449012-61951d621555"),
    alt: "A kitchen with a timber island and stools",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/8fd0resdtBk",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  serviceNewBuild: {
    src: unsplash("1625337904562-efe0a0d9793f"),
    alt: "Brick walls of a house going up, with a mortar tub on the slab",
    width: 2400,
    height: 3600,
    credit: "Unsplash, unsplash.com/photos/0L1e0vqQHIM",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  // Insights, one per article (keyed by the article's slug in insightImagery below)
  sunlitLivingRoom: {
    src: unsplash("1665249934445-1de680641f50"),
    alt: "A sunlit living room with a cream sofa, plants and tall curtains",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/AgK_XAqSbfk",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  restaurantCounter: {
    src: unsplash("1622140739492-f82f386260b5"),
    alt: "A restaurant with timber tables, high stools and an open counter",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/iFyLBKmCrmQ",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  swatchesOnPlan: {
    src: unsplash("1667400104764-a5fd01a919b0"),
    alt: "A hand holding a fan of colour swatches over a floor plan",
    width: 2400,
    height: 3600,
    credit: "Unsplash, unsplash.com/photos/pdCTX1harH4",
    provisional: !STOCK_PHOTOS_ACCEPTED,
    focus: "50% 60%",
  },
  // Spares, for any other section that needs one
  diningByWindow: {
    src: unsplash("1623903800664-a840b8be323b"),
    alt: "A dining table under a pendant light beside a wall of tall windows",
    width: 2400,
    height: 1350,
    credit: "Unsplash, unsplash.com/photos/DsH3VOZanYA",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  slattedCafe: {
    src: unsplash("1553487164-47dd19cf0a72"),
    alt: "A long room lined with vertical timber slats, with timber tables and stools",
    width: 2400,
    height: 2370,
    credit: "Unsplash, unsplash.com/photos/CVVbynP7DQ4",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  roofTrusses: {
    src: unsplash("1621673610286-a6b5e788ab82"),
    alt: "New timber roof trusses against a blue sky",
    width: 2400,
    height: 3600,
    credit: "Unsplash, unsplash.com/photos/o-ANXY28n_w",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },

  // About (round 7, 23 Nov 2026). The hero behind the opening words and a stand-in for each founder's
  // portrait. No faces anywhere: a stranger's face must never be read as Zhafiri's or Shaidee's, so
  // the founders' frames hold still lifes of the work. (The team's own photograph replaced the site
  // crew that stood in for it in round 10: studioImagery.team, below.)
  aboutHero: {
    src: unsplash("1611827886404-495e633249ae"),
    alt: "A pale stone stair rising past a screen of timber slats under a skylight",
    width: 2400,
    height: 1600,
    focus: "50% 45%",
    credit: "Unsplash, unsplash.com/photos/8vLUJOdQR2Q",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  founderDesk: {
    src: unsplash("1781888688940-5730c3fd5baf"),
    alt: "Floor plans and a laptop on a marble desk",
    width: 2400,
    height: 3598,
    focus: "50% 62%",
    credit: "Unsplash, unsplash.com/photos/rn00OVh0gEI",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  founderSite: {
    src: unsplash("1791560120599-bc1063fb6a81"),
    alt: "Two white hard hats and work gloves hanging on hooks",
    width: 2400,
    height: 3600,
    focus: "50% 55%",
    credit: "Unsplash, unsplash.com/photos/uBhOzqx8__0",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },

  // Round 7b (23 Nov 2026): the client asked for professional headshots in the founders' frames.
  // Stand-ins only, until the studio's own portraits arrive. Like every photograph here they are
  // provisional: publicImage() drops them from production and the launch check blocks a live build
  // while they are referenced, so a stranger's face never goes live under a founder's name.
  // Unused since round 17, when the founders' own portraits arrived (studioImagery, below).
  founderPortraitA: {
    src: unsplash("1625850902501-cc6baef3e3b2"),
    alt: "Head-and-shoulders portrait of a man in a black T-shirt against a dark mottled backdrop",
    width: 2400,
    height: 3607,
    focus: "50% 38%",
    credit: "Unsplash, unsplash.com/photos/dwogG5EROW4",
    provisional: true,
  },
  founderPortraitB: {
    src: unsplash("1624395213043-fa2e123b2656"),
    alt: "Head-and-shoulders portrait of a man in a black T-shirt against a dark backdrop",
    width: 2400,
    height: 3600,
    focus: "50% 34%",
    credit: "Unsplash, unsplash.com/photos/hr_feH2URs0",
    provisional: true,
  },

  // The footer's background from round 7b, after the client's reference: a warm, sunlit interior.
  // Unused since round 12, when the footer became solid Chinese Black.
  // footerRoom is the first choice; footerWall (plaster with leaf shadows) is the closer match in
  // tone but has no depth of room.
  footerRoom: {
    src: unsplash("1690927324993-53afef8c85ee"),
    alt: "Sunlight falling through a slatted skylight across a pale wall, with a tree in silhouette",
    width: 2400,
    height: 1600,
    focus: "60% 50%",
    credit: "Unsplash, unsplash.com/photos/BtSNothdKo4",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
  footerWall: {
    src: unsplash("1690983323067-aabb5b097c2a"),
    alt: "Soft leaf shadows on a beige plaster wall",
    width: 2400,
    height: 1600,
    credit: "Unsplash, unsplash.com/photos/lRIvBrnVEwA",
    provisional: !STOCK_PHOTOS_ACCEPTED,
  },
} satisfies Record<string, Image>;

/**
 * The studio's own photographs, cleared by the agency for the site, so not provisional.
 * The team (round 10, 7 Dec 2026): the group photograph the agency supplied (MR5_8678), for
 * About, Our team. It is described by what it shows, naming nobody and no one's gender. The
 * photographer is not known yet, so there is no credit; the credit and every member's agreement to
 * appear are listed in docs/CONFIRMATIONS.md. Exported at 2400 px wide, metadata removed.
 */
export const studioImagery = {
  team: {
    src: "/images/team/rouang-team.jpg",
    alt: "Seven members of the ROUANG team in a white-panelled room under a crystal chandelier, three seated and four standing, most in black ROUANG T-shirts",
    width: 2400,
    height: 1601,
    focus: "50% 70%",
    provisional: false,
  },
  // The founders' own portraits (round 17, 14 Dec 2026), supplied by the client: black-and-white
  // studio portraits on a dark backdrop. Shown at the head of each founder's column on About, in place
  // of the stand-ins above. Exported as supplied, metadata removed.
  founderZhafiri: {
    src: "/images/team/zhafiri-zainol.jpg",
    alt: "Portrait of Zhafiri Zainol",
    width: 1024,
    height: 1536,
    provisional: false,
  },
  founderShaidee: {
    src: "/images/team/shaidee-hafizi-khalid.jpg",
    alt: "Portrait of Shaidee Hafizi Khalid",
    width: 960,
    height: 1280,
    provisional: false,
  },
  // The Services before-and-after (14 Dec 2026), supplied by the client: one living room during
  // construction and finished, from nearly the same spot. They replace the two stand-in kitchens. The
  // two shots differ a little in place and lens, so the finished one was scaled and moved to sit on
  // the first (fitted on the back wall: shelving, cabinet, cornice) and both cut to the same 3:2
  // frame; the slider's line then parts one room. Metadata removed. Which project it is, and so any
  // caption naming it, waits on the client (docs/CONFIRMATIONS.md).
  servicesBefore: {
    src: "/images/services/living-room-before.jpg",
    alt: "A living room during construction: bare plasterboard walls and ceiling with taped joints, empty shelving either side of a framed panel, and the floor under protective sheeting",
    width: 1500,
    height: 1000,
    provisional: false,
  },
  servicesAfter: {
    src: "/images/services/living-room-after.jpg",
    alt: "The same living room finished: white panelled walls, lit shelves and cabinets, a crystal chandelier, grey armchairs, and a gold calligraphy panel lit from behind",
    width: 1500,
    height: 1000,
    provisional: false,
  },
} satisfies Record<string, Image>;

/**
 * The picture for each article, by slug. The four published on 22 December 2026 carry ROUANG's own
 * photographs: a room on site (the Services before-and-after) and the finished house in Ampang. The
 * drafts still have temporary ones. A picture has no caption, so never use a render here: it would
 * pass for a finished room.
 */
export const insightImagery: Record<string, Image> = {
  "cara-pilih-kontraktor-rumah-kl-selangor": studioImagery.servicesBefore,
  "kos-renovate-rumah-klang-valley-quotation-murah": {
    src: "/images/projects/ampang/set/ampang-8105.jpg",
    alt: "Black cabinetry and a black range hood over a strongly veined marble counter",
    width: 2400,
    height: 1601,
    provisional: false,
  },
  "best-or-cheapest-interior-designer-kl-selangor": {
    src: "/images/projects/ampang/set/ampang-8060.jpg",
    alt: "Arched black-framed glass doors set in white panelled joinery",
    width: 2400,
    height: 1601,
    provisional: false,
  },
  "extending-terrace-house-klang-valley-permit": {
    src: "/images/projects/ampang/ampang-porch.jpg",
    alt: "The porch of a finished house: an arched black front door with amber glass, tall black-framed windows and ceiling fans",
    width: 2400,
    height: 1601,
    provisional: false,
  },
  "how-to-choose-an-interior-designer-malaysia": placeholderImagery.sunlitLivingRoom,
  "restaurant-interior-design-decisions": placeholderImagery.restaurantCounter,
  "what-shapes-interior-design-cost": placeholderImagery.swatchesOnPlan,
};
