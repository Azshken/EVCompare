export interface LandingPage {
  slug: string;
  carIds: [string, string];
  verdict: { sk: string; en: string };
  relatedSlugs: string[];
  noindex?: boolean;
  draft?: boolean;
}

export const landingPages: LandingPage[] = [
  {
    slug: "tesla-model-3-vs-hyundai-ioniq-5",
    carIds: ["tesla-model-3", "hyundai-ioniq-5"],
    verdict: {
      sk: "[PLACEHOLDER – sem napíšte verdikt pre Tesla Model 3 vs Hyundai IONIQ 5]",
      en: "[PLACEHOLDER – write the verdict for Tesla Model 3 vs Hyundai IONIQ 5]",
    },
    relatedSlugs: ["mg-mg4-vs-volkswagen-id.3", "skoda-elroq-vs-kia-ev3"],
    draft: true,
  },
  {
    slug: "mg-mg4-vs-volkswagen-id.3",
    carIds: ["mg-mg4", "volkswagen-id.3"],
    verdict: {
      sk: "[PLACEHOLDER – sem napíšte verdikt pre MG MG4 vs Volkswagen ID.3]",
      en: "[PLACEHOLDER – write the verdict for MG MG4 vs Volkswagen ID.3]",
    },
    relatedSlugs: ["tesla-model-3-vs-hyundai-ioniq-5", "skoda-elroq-vs-kia-ev3"],
    draft: true,
  },
  {
    slug: "skoda-elroq-vs-kia-ev3",
    carIds: ["skoda-elroq", "kia-ev3"],
    verdict: {
      sk: "[PLACEHOLDER – sem napíšte verdikt pre Škoda Elroq vs Kia EV3]",
      en: "[PLACEHOLDER – write the verdict for Škoda Elroq vs Kia EV3]",
    },
    relatedSlugs: ["tesla-model-3-vs-hyundai-ioniq-5", "mg-mg4-vs-volkswagen-id.3"],
    draft: true,
  },
];

export function getLandingBySlug(slug: string): LandingPage | undefined {
  return landingPages.find((page) => page.slug === slug);
}
