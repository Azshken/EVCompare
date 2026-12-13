import { Head } from 'vite-react-ssg'
import { useI18n } from '../../i18n'
import { SITE_URL } from '../../config/site'

const OG_IMAGE = `${SITE_URL}/og-image.png`

interface SeoProps {
  title: string
  description: string
  path: string
  jsonLd?: Record<string, unknown>
  noindex?: boolean
}

export function Seo({ title, description, path, jsonLd, noindex }: SeoProps) {
  const { lang } = useI18n()
  const url = `${SITE_URL}${path === '/' ? '/' : path}`
  const locale = lang === 'sk' ? 'sk_SK' : 'en_GB'

  return (
    <Head>
      <html lang={lang} />
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={OG_IMAGE} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content={locale} />
      <meta property="og:site_name" content="EVCompare" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={OG_IMAGE} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Head>
  )
}
