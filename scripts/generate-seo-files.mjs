import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const siteSrc = readFileSync(join(root, 'src/config/site.ts'), 'utf8');
const match = siteSrc.match(/SITE_URL\s*=\s*"([^"]+)"/);
if (!match) throw new Error('Could not parse SITE_URL from src/config/site.ts');
const SITE_URL = match[1];

mkdirSync(join(root, 'dist'), { recursive: true });

// --- robots.txt from template ---
let robots = readFileSync(join(root, 'seo-templates/robots.txt'), 'utf8');
robots = robots.replaceAll('%%SITE_URL%%', SITE_URL);
writeFileSync(join(root, 'dist/robots.txt'), robots);
console.log('Wrote dist/robots.txt');

// --- extract dynamic routes from TS data (no extra deps) ---
function extractEntries(filePath, routePrefix) {
  const src = readFileSync(join(root, filePath), 'utf8');
  const start = src.indexOf('= [');
  if (start === -1) return [];
  const end = src.indexOf('];', start);
  if (end === -1) return [];
  const arraySrc = src.slice(start + 2, end + 1);

  const entries = [];
  const blocks = arraySrc.split(/\{\s*slug:/).slice(1);
  for (const block of blocks) {
    const slugMatch = block.match(/^\s*"([^"]+)"/);
    if (!slugMatch) continue;
    const slug = slugMatch[1];
    const draft = /draft:\s*true/.test(block);
    const noindex = /noindex:\s*true/.test(block);
    const dateMatch = block.match(/date:\s*"([^"]+)"/);
    const date = dateMatch ? dateMatch[1] : null;
    const carIdsMatch = block.match(/carIds:\s*\[([^\]]+)\]/);
    const carIds = carIdsMatch
      ? carIdsMatch[1].match(/"([^"]+)"/g)?.map((s) => s.slice(1, -1)) ?? []
      : [];
    entries.push({ slug, draft, noindex, date, route: `${routePrefix}/${slug}`, carIds });
  }
  return entries;
}

const landings = extractEntries('src/data/landingPages.ts', '/porovnanie');
const articles = extractEntries('src/data/articles.ts', '/clanok');

// --- build-time check: non-draft landing pages must reference existing car ids ---
const evModels = JSON.parse(readFileSync(join(root, 'src/data/evModels.json'), 'utf8'));
const validCarIds = new Set(evModels.map((m) => m.id));

for (const landing of landings) {
  if (landing.draft) continue;
  for (const carId of landing.carIds || []) {
    if (!validCarIds.has(carId)) {
      throw new Error(
        `Landing page "${landing.slug}" (not draft) references missing car id "${carId}". Fix carIds or set draft: true.`
      );
    }
  }
}

const staticRoutes = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/blog', changefreq: 'monthly', priority: '0.8' },
  { path: '/partners', changefreq: 'monthly', priority: '0.6' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
];

const dynamic = [...landings, ...articles].filter((e) => !e.draft && !e.noindex);

const urls = [
  ...staticRoutes.map((r) => ({ loc: r.path, changefreq: r.changefreq, priority: r.priority })),
  ...dynamic.map((e) => ({
    loc: e.route,
    changefreq: 'monthly',
    priority: '0.7',
    lastmod: e.date || undefined,
  })),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => {
    let entry = `  <url>
    <loc>${SITE_URL}${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>`;
    if (u.lastmod) entry += `\n    <lastmod>${u.lastmod}</lastmod>`;
    entry += `\n  </url>`;
    return entry;
  })
  .join('\n')}
</urlset>
`;

writeFileSync(join(root, 'dist/sitemap.xml'), xml);
console.log(`Wrote dist/sitemap.xml (${urls.length} urls)`);
