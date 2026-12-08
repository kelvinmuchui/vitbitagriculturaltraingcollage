import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SEO_PAGES, SITE_URL, type SeoPage } from '../src/seoPages';

interface SchemaEntity {
  '@type'?: string | string[];
  [key: string]: unknown;
}

interface SchemaGraph {
  '@context': string;
  '@graph': SchemaEntity[];
}

const outputDirectory = path.resolve('dist');
const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
const schemaScript = template.match(
  /<script id="site-structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/,
);

if (!schemaScript) {
  throw new Error('Could not find the site structured-data script in dist/index.html.');
}

const baseSchema = JSON.parse(schemaScript[1]) as SchemaGraph;

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/'/g, '&#39;');

const serializeJsonLd = (value: unknown) => JSON.stringify(value)
  .replace(/</g, '\\u003c')
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029');

const replaceMeta = (
  html: string,
  attribute: 'name' | 'property',
  key: string,
  value: string,
) => {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagPattern = new RegExp(`<meta\\s+${attribute}="${escapedKey}"\\s+content="[^"]*"\\s*\\/?>`);
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  if (tagPattern.test(html)) return html.replace(tagPattern, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
};

const replaceLink = (html: string, rel: string, href: string, hreflang?: string) => {
  const linkPattern = hreflang
    ? new RegExp(`<link\\s+rel="${rel}"\\s+hreflang="${hreflang}"\\s+href="[^"]*"\\s*\\/?>`)
    : new RegExp(`<link\\s+rel="${rel}"\\s+href="[^"]*"\\s*\\/?>`);
  const link = `<link rel="${rel}"${hreflang ? ` hreflang="${hreflang}"` : ''} href="${escapeHtml(href)}" />`;
  if (linkPattern.test(html)) return html.replace(linkPattern, link);
  return html.replace('</head>', `    ${link}\n  </head>`);
};

const getPageSchema = (page: SeoPage): SchemaGraph => ({
  '@context': 'https://schema.org',
  '@graph': baseSchema['@graph']
    .filter((entity) => {
      const types = Array.isArray(entity['@type']) ? entity['@type'] : [entity['@type']];
      if (types.includes('EducationalOrganization') || types.includes('WebSite')) return true;
      if (types.includes('Course')) return page.includesCourses === true;
      if (types.includes('FAQPage')) return page.includesFaq === true;
      return false;
    })
    .map((entity) => {
      if (entity['@type'] !== 'FAQPage') return entity;
      const pageUrl = new URL(page.path, SITE_URL).href;
      return { ...entity, '@id': `${pageUrl}#faq` };
    }),
});

for (const [view, page] of Object.entries(SEO_PAGES)) {
  if (view === 'home') continue;

  const pageUrl = new URL(page.path, SITE_URL).href;
  const pageImage = `${SITE_URL}/og-image.jpg`;
  const robots = page.isNoIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`);

  for (const [key, value] of Object.entries({
    description: page.description,
    keywords: page.keywords,
    author: 'VIBIT Agricultural Training College',
    robots,
    'twitter:card': 'summary_large_image',
    'twitter:title': page.title,
    'twitter:description': page.description,
    'twitter:image': pageImage,
    'twitter:url': pageUrl,
  })) {
    html = replaceMeta(html, 'name', key, value);
  }

  for (const [key, value] of Object.entries({
    'og:title': page.title,
    'og:description': page.description,
    'og:url': pageUrl,
    'og:type': page.ogType,
    'og:site_name': 'VIBIT Agricultural Training College',
    'og:image': pageImage,
    'og:locale': 'en_KE',
  })) {
    html = replaceMeta(html, 'property', key, value);
  }

  html = replaceLink(html, 'canonical', pageUrl);
  html = replaceLink(html, 'alternate', pageUrl, 'en-KE');
  html = replaceLink(html, 'alternate', pageUrl, 'en');
  html = replaceLink(html, 'alternate', pageUrl, 'x-default');

  html = html.replace(schemaScript[0], (
    `<script id="site-structured-data" type="application/ld+json">` +
    `${serializeJsonLd(getPageSchema(page))}</script>`
  ));

  if (page.breadcrumbName) {
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: page.breadcrumbName,
          item: pageUrl,
        },
      ],
    };
    html = html.replace(
      '</head>',
      `    <script id="dynamic-page-schema" type="application/ld+json">${serializeJsonLd(breadcrumb)}</script>\n  </head>`,
    );
  }

  const routeDirectory = path.join(outputDirectory, page.path.replace(/^\//, ''));
  await mkdir(routeDirectory, { recursive: true });
  await writeFile(path.join(routeDirectory, 'index.html'), html);
}
