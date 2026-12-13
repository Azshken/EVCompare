export interface ArticleMeta {
  slug: string;
  title: { sk: string; en: string };
  date: string;
  description: { sk: string; en: string };
  related: { label: { sk: string; en: string }; href: string }[];
  noindex?: boolean;
  draft?: boolean;
  cta: {
    label: { sk: string; en: string };
    href: string;
  };
}

export const articles: ArticleMeta[] = [
  {
    slug: "placeholder",
    title: {
      sk: "[PLACEHOLDER] Testovací článok",
      en: "[PLACEHOLDER] Test article",
    },
    date: "2026-12-09",
    description: {
      sk: "Testovací článok na overenie šablóny. Skutočný obsah bude doplnený neskôr.",
      en: "Test article to verify the template. Real content will be added later.",
    },
    related: [
      {
        label: { sk: "Batérie LFP vs NMC", en: "LFP vs NMC batteries" },
        href: "/blog",
      },
      {
        label: { sk: "Tesla Model 3 vs Hyundai IONIQ 5", en: "Tesla Model 3 vs Hyundai IONIQ 5" },
        href: "/porovnanie/tesla-model-3-vs-hyundai-ioniq-5",
      },
    ],
    cta: {
      label: {
        sk: "Vypočítajte si úspory",
        en: "Calculate your savings",
      },
      href: "/?km=18000&elec=0.173&fuel=1.834&car=tesla-model-3",
    },
    draft: true,
  },
];

export function getArticleBySlug(slug: string): ArticleMeta | undefined {
  return articles.find((article) => article.slug === slug);
}
