import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useI18n } from '../../i18n';
import articleContent from '../../content/lfp-vs-nmc.md?raw';
import { Seo } from './Seo';

export function BlogPage({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();

  return (
    <div className="blog-page surface-card">
      <Seo title={t('seoBlogTitle')} description={t('seoBlogDescription')} path="/blog" />
      <button type="button" className="car-back-btn" onClick={onBack}>
        ← {t('back')}
      </button>
      <h2 className="blog-title">{t('blogArticleTitle')}</h2>

      <article className="blog-content">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {articleContent}
        </ReactMarkdown>
      </article>
    </div>
  );
}
