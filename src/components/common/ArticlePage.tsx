import { useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useI18n } from "../../i18n";
import { Seo } from "./Seo";
import type { ArticleMeta } from "../../data/articles";
import { landingPages } from "../../data/landingPages";
import { SITE_URL } from "../../config/site";
import placeholderBody from "../../content/placeholder-article.md?raw";

const bodies: Record<string, string> = {
  placeholder: placeholderBody,
};

interface ArticlePageProps {
  article: ArticleMeta;
  onBack: () => void;
}

export function ArticlePage({ article, onBack }: ArticlePageProps) {
  const { lang, t } = useI18n();
  const navigate = useNavigate();
  const body = bodies[article.slug] ?? "";

  const visibleRelated = article.related.filter((item) => {
    const match = item.href.match(/^\/porovnanie\/([^/]+)$/);
    if (match) {
      const lp = landingPages.find((p) => p.slug === match[1]);
      return !lp?.draft;
    }
    return true;
  });

  return (
    <div className="blog-page surface-card">
      <Seo
        title={`${article.title[lang]} – EVCompare`}
        description={article.description[lang]}
        path={`/clanok/${article.slug}`}
        noindex={!!article.draft}
        jsonLd={article.draft ? undefined : {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title[lang],
          datePublished: article.date,
          description: article.description[lang],
          author: { "@type": "Organization", name: "EVCompare" },
          publisher: { "@type": "Organization", name: "EVCompare" },
          mainEntityOfPage: `${SITE_URL}/clanok/${article.slug}`,
        }}
      />

      <button type="button" className="car-back-btn" onClick={onBack}>
        ← {t("back")}
      </button>

      <h1 className="blog-title">{article.title[lang]}</h1>
      <p style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", marginTop: "-0.5rem" }}>
        {article.date}
      </p>

      <article className="blog-content">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
      </article>

      {visibleRelated.length > 0 && (
        <section style={{ marginTop: "1.5rem" }}>
          <h2 style={{ fontSize: "1.1rem" }}>
            {lang === "sk" ? "Súvisiace" : "Related"}
          </h2>
          <ul style={{ paddingLeft: "1.2rem", marginTop: "0.5rem" }}>
            {visibleRelated.map((item) => (
              <li key={item.href}>
                <button
                  type="button"
                  onClick={() => navigate(item.href)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--color-primary)",
                    cursor: "pointer",
                    textDecoration: "underline",
                    padding: 0,
                  }}
                >
                  {item.label[lang]}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section style={{ marginTop: "1.5rem" }}>
        <a
          href={article.cta.href}
          style={{
            display: "inline-block",
            background: "var(--color-primary)",
            color: "#fff",
            padding: "0.6rem 1rem",
            borderRadius: "8px",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          {article.cta.label[lang]}
        </a>
      </section>
    </div>
  );
}
