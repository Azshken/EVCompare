import type { RouteRecord } from 'vite-react-ssg'
import App from './App'
import { I18nProvider } from './i18n'
import { CurrencyProvider } from './currency'
import { landingPages } from './data/landingPages'
import { articles } from './data/articles'

function Root() {
  return (
    <I18nProvider>
      <CurrencyProvider>
        <App />
      </CurrencyProvider>
    </I18nProvider>
  )
}

export const routes: RouteRecord[] = [
  { path: '/', element: <Root /> },
  { path: '/privacy', element: <Root /> },
  { path: '/partners', element: <Root /> },
  { path: '/blog', element: <Root /> },
  {
    path: '/car/:id',
    element: <Root />,
    getStaticPaths: async () => {
      const models = (await import('./data/evModels.json')).default as { id: string }[];
      return models.map((m) => `/car/${encodeURIComponent(m.id)}`);
    },
  },
  ...landingPages.map((page) => ({
    path: `/porovnanie/${page.slug}`,
    element: <Root />,
  })),
  ...articles.map((article) => ({
    path: `/clanok/${article.slug}`,
    element: <Root />,
  })),
  { path: '/embed', element: <Root /> },
]
