import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const siteSrc = readFileSync(join(root, 'src/config/site.ts'), 'utf8');
const match = siteSrc.match(/SITE_URL\s*=\s*"([^"]+)"/);
if (!match) throw new Error('Could not parse SITE_URL from src/config/site.ts');
const SITE_URL = match[1];

for (const file of ['public/sitemap.xml', 'public/robots.txt']) {
  const path = join(root, file);
  let content = readFileSync(path, 'utf8');
  content = content.replaceAll('%%SITE_URL%%', SITE_URL);
  writeFileSync(path, content);
  console.log(`Replaced %%SITE_URL%% in ${file}`);
}
