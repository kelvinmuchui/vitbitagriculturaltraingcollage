import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { COURSE_CATALOG_DATA, INSTITUTION_INFO, OFFICIAL_FAQS } from '../src/catalogData';
import { GEO_LANDING_PAGES } from '../src/geoLandingData';
import { AGRICULTURAL_RESOURCES } from '../src/resourcesData';
import { buildStructuredDataGraph, serializeJsonLd } from '../src/schemaBuilder';
import {
  SEO_PAGES,
  SITE_URL,
  getAllIndexableRoutes,
  type SeoPage,
} from '../src/seoPages';

const outputDirectory = path.resolve('dist');
const publicDirectory = path.resolve('public');
const template = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');

const schemaScriptPattern =
  /<script id="site-structured-data" type="application\/ld\+json">[\s\S]*?<\/script>/;

if (!schemaScriptPattern.test(template)) {
  throw new Error('Could not find #site-structured-data script in dist/index.html.');
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&#39;');

const replaceMeta = (
  html: string,
  attribute: 'name' | 'property',
  key: string,
  value: string,
): string => {
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tagPattern = new RegExp(
    `<meta\\s+${attribute}="${escapedKey}"\\s+content="[^"]*"\\s*\\/?>`,
  );
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`;
  if (tagPattern.test(html)) return html.replace(tagPattern, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
};

const replaceLink = (
  html: string,
  rel: string,
  href: string,
  hreflang?: string,
): string => {
  const linkPattern = hreflang
    ? new RegExp(`<link\\s+rel="${rel}"\\s+hreflang="${hreflang}"\\s+href="[^"]*"\\s*\\/?>`)
    : new RegExp(`<link\\s+rel="${rel}"\\s+href="[^"]*"\\s*\\/?>`);
  const link = `<link rel="${rel}"${
    hreflang ? ` hreflang="${hreflang}"` : ''
  } href="${escapeHtml(href)}" />`;
  if (linkPattern.test(html)) return html.replace(linkPattern, link);
  return html.replace('</head>', `    ${link}\n  </head>`);
};

const formatFee = (course: (typeof COURSE_CATALOG_DATA)[number]): string => {
  const total =
    course.fees.total ??
    course.fees.tuition + (course.fees.labFee || 0) + (course.fees.deposit || 0);
  return `KSh ${total.toLocaleString('en-KE')}`;
};

const renderNavHtml = (): string => `
  <header>
    <nav aria-label="Primary Navigation">
      <a href="/">${escapeHtml(INSTITUTION_INFO.name)}</a>
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/about">About VIBIT</a></li>
        <li><a href="/coffee-school-nairobi">Coffee School in Nairobi</a></li>
        <li><a href="/courses">Courses</a></li>
        <li><a href="/admissions">Admissions</a></li>
        <li><a href="/student-life">Student Life</a></li>
        <li><a href="/resources">News &amp; Blog</a></li>
        <li><a href="/contact">Contact</a></li>
      </ul>
    </nav>
  </header>`;

const renderBreadcrumbsHtml = (seo: SeoPage): string => {
  if (!seo.breadcrumbName) return '';
  const parent = seo.breadcrumbParent
    ? ` / <a href="${escapeHtml(seo.breadcrumbParent.path)}">${escapeHtml(
        seo.breadcrumbParent.name,
      )}</a>`
    : '';
  return `<nav aria-label="Breadcrumb"><a href="/">Home</a>${parent} / <span aria-current="page">${escapeHtml(
    seo.breadcrumbName,
  )}</span></nav>`;
};

const renderCoursesHtml = (courses: readonly (typeof COURSE_CATALOG_DATA)[number][]): string => `
  <section aria-labelledby="ssr-courses-heading">
    <h2 id="ssr-courses-heading">Course Directory, Durations, Fees &amp; Entry Requirements</h2>
    <ul>
      ${courses
        .map(
          (course) => `<li>
            <h3>${escapeHtml(course.title)} (${escapeHtml(course.level)})</h3>
            <p>${escapeHtml(course.description)}</p>
            <p>Duration: ${escapeHtml(course.duration)} | Credential: ${escapeHtml(
            course.certification,
          )} | Fees: ${escapeHtml(formatFee(course))}</p>
            <p>Entry Requirements: ${escapeHtml(
              Array.isArray(course.requirements)
                ? course.requirements.join('; ')
                : String(course.requirements || ''),
            )}</p>
            <a href="/admissions">Apply for ${escapeHtml(course.title)}</a>
          </li>`,
        )
        .join('\n')}
    </ul>
  </section>`;

const renderFaqsHtml = (
  faqs: readonly { question: string; answer: string; relatedRoute?: string; relatedRouteLabel?: string }[],
  heading = 'Frequently Asked Questions',
): string => `
  <section aria-labelledby="ssr-faq-heading">
    <h2 id="ssr-faq-heading">${escapeHtml(heading)}</h2>
    <dl>
      ${faqs
        .map(
          (faq) => `<div>
            <dt>${escapeHtml(faq.question)}</dt>
            <dd>
              <p>${escapeHtml(faq.answer)}</p>
              ${
                faq.relatedRoute
                  ? `<a href="${escapeHtml(faq.relatedRoute)}">${escapeHtml(
                      faq.relatedRouteLabel || 'Learn more',
                    )}</a>`
                  : ''
              }
            </dd>
          </div>`,
        )
        .join('\n')}
    </dl>
  </section>`;

const renderFooterHtml = (): string => `
  <footer>
    <section>
      <h2>${escapeHtml(INSTITUTION_INFO.name)} (${escapeHtml(INSTITUTION_INFO.legalName)})</h2>
      <p>TVETA Registration Number: ${escapeHtml(INSTITUTION_INFO.tvetaRegistrationNumber)}</p>
      <address>
        ${escapeHtml(INSTITUTION_INFO.fullAddress)} (${escapeHtml(INSTITUTION_INFO.poBox)})<br />
        Phone: <a href="tel:${escapeHtml(INSTITUTION_INFO.phones[0].e164)}">${escapeHtml(
          INSTITUTION_INFO.phones[0].display,
        )}</a> / <a href="tel:${escapeHtml(INSTITUTION_INFO.phones[1].e164)}">${escapeHtml(
          INSTITUTION_INFO.phones[1].display,
        )}</a><br />
        Email: <a href="mailto:${escapeHtml(INSTITUTION_INFO.email)}">${escapeHtml(
          INSTITUTION_INFO.email,
        )}</a>
      </address>
    </section>
    <section>
      <h3>Specialized Training Pathways</h3>
      <ul>
        <li><a href="/barista-training-nairobi">Barista Training in Nairobi</a></li>
        <li><a href="/coffee-technology-courses-kenya">Coffee Technology Courses in Kenya</a></li>
        <li><a href="/coffee-roasting-and-cupping">Coffee Roasting and Cupping</a></li>
        <li><a href="/coffee-school-nairobi">Coffee School in Nairobi</a></li>
        <li><a href="/agricultural-courses-kenya">Agricultural Courses in Kenya</a></li>
        <li><a href="/agribusiness-training">Agribusiness Training</a></li>
        <li><a href="/hospitality-courses-nairobi">Hospitality Courses in Nairobi</a></li>
        <li><a href="/tvet-courses-nairobi">TVET Courses in Nairobi</a></li>
      </ul>
    </section>
    <section>
      <h3>Strategic Institutional Partners</h3>
      <ul>
        ${INSTITUTION_INFO.partners
          .map(
            (p) =>
              `<li><a href="/about#strategic-partnerships">${escapeHtml(p.name)}: ${escapeHtml(
                p.scope,
              )}</a></li>`,
          )
          .join('\n')}
      </ul>
    </section>
  </footer>`;

const buildMainContentHtml = (view: string, resourceSlug?: string): string => {
  if (view === 'about') {
    return `
      <h1>About VIBIT Agricultural Training College</h1>
      <p>VIBIT Agricultural Training College (${escapeHtml(
        INSTITUTION_INFO.legalName,
      )}) is a TVETA-registered private technical and vocational college in Westlands, Nairobi providing hands-on training in specialty coffee, agriculture, agribusiness, co-operative management, and hospitality.</p>
      <section>
        <h2>Vision &amp; Mission</h2>
        <p><strong>Vision:</strong> To be a recognized East African centre of practical excellence in specialty coffee, modern agriculture, agribusiness enterprise, and hospitality skill development.</p>
        <p><strong>Mission:</strong> To deliver competency-based training through commercial coffee laboratories, applied agricultural instruction, transparent fee structures, and verifiable institutional partnerships.</p>
      </section>
      <section id="tveta-verification">
        <h2>Verified TVETA Registration &amp; Programme Distinction</h2>
        <p>Registration Number: <strong>${escapeHtml(
          INSTITUTION_INFO.tvetaRegistrationNumber,
        )}</strong>. Verify institutional registration via the official TVETA Kenya portal at <a href="${escapeHtml(
          INSTITUTION_INFO.tvetaPortalUrl,
        )}">tveta.go.ke</a> and <a href="${escapeHtml(
          INSTITUTION_INFO.tvetaMisPortalUrl,
        )}">mis.tveta.go.ke</a>.</p>
        <h3>TVET / CDACC Qualifications</h3>
        <ul>
          ${COURSE_CATALOG_DATA.filter((c) => c.tvetClassification !== 'institutional-professional')
            .map((c) => `<li>${escapeHtml(c.title)} — ${escapeHtml(c.certification)}</li>`)
            .join('\n')}
        </ul>
        <h3>Institutional &amp; Professional Short Courses</h3>
        <ul>
          ${COURSE_CATALOG_DATA.filter((c) => c.tvetClassification === 'institutional-professional')
            .map((c) => `<li>${escapeHtml(c.title)} — ${escapeHtml(c.certification)}</li>`)
            .join('\n')}
        </ul>
      </section>
      <section>
        <h2>Academic Departments &amp; Governance</h2>
        <ul>
          ${INSTITUTION_INFO.departments
            .map(
              (d) =>
                `<li><a href="${escapeHtml(d.route)}">${escapeHtml(d.name)}</a>: ${escapeHtml(
                  d.focus,
                )}</li>`,
            )
            .join('\n')}
        </ul>
      </section>
      <section id="strategic-partnerships">
        <h2>Strategic Partnerships</h2>
        <ul>
          ${INSTITUTION_INFO.partners
            .map((p) => `<li><strong>${escapeHtml(p.name)}</strong>: ${escapeHtml(p.scope)}</li>`)
            .join('\n')}
        </ul>
      </section>
      ${renderFaqsHtml(OFFICIAL_FAQS.filter((f) => ['faq-location', 'faq-tveta-registered', 'faq-qualifications', 'faq-practical-training'].includes(f.id)))}`;
  }

  if (view === 'coffee-school-nairobi') {
    const coffeeCourses = COURSE_CATALOG_DATA.filter((c) => c.department === 'coffee');
    return `
      <h1>Specialty Coffee School in Nairobi</h1>
      <p>Train in the coffee value chain from farm to cup at VIBIT Agricultural Training College, Leomar Court, 45 Westlands Road, Nairobi. Programmes cover Coffee Barista Skills, Commercial Coffee Roasting, Coffee Cupping &amp; Technology, Coffee Agronomy, and Certificate in AI in Coffee Industry.</p>
      <p>Explore specialized pathways: <a href="/barista-training-nairobi">Barista Training in Nairobi</a> | <a href="/coffee-technology-courses-kenya">Coffee Technology Courses in Kenya</a> | <a href="/coffee-roasting-and-cupping">Coffee Roasting and Cupping</a>.</p>
      ${renderCoursesHtml(coffeeCourses)}
      ${renderFaqsHtml(OFFICIAL_FAQS.filter((f) => ['faq-location', 'faq-barista-training', 'faq-coffee-roasting', 'faq-coffee-tech', 'faq-practical-training', 'faq-how-to-apply'].includes(f.id)))}`;
  }

  if (view === 'courses') {
    return `
      <h1>TVET-Registered Coffee, Agriculture &amp; Hospitality Courses</h1>
      <p>Compare all 18 programmes offered by VIBIT Agricultural Training College across Specialty Coffee, Agriculture &amp; Agribusiness, Co-operative Management, and Hospitality.</p>
      ${renderCoursesHtml(COURSE_CATALOG_DATA)}
      ${renderFaqsHtml(OFFICIAL_FAQS)}`;
  }

  if (view === 'admissions') {
    return `
      <h1>Admissions at VIBIT Agricultural Training College</h1>
      <p>Apply online or visit Leomar Court, 45 Westlands Road, Westlands, Nairobi for January, May, September, and monthly intakes. Call or WhatsApp 0708 137992 or 0759 065 090.</p>
      <section>
        <h2>Entry Requirements &amp; Fee Payment Channels</h2>
        <p><strong>Level 6 Diplomas:</strong> KCSE C- (Minus) or Level 5 Certificate. <strong>Level 5 Certificates:</strong> KCSE D (Plain) or D+ (track dependent). <strong>Short Courses &amp; Level 3:</strong> Open practical entry.</p>
        <p><strong>M-Pesa:</strong> Paybill 542542, Account 303406 (VBT COFFEE AND SKILL HUB LIMITED). <strong>Bank:</strong> I&amp;M Bank Sarit Centre Branch, Account 00308561846250.</p>
      </section>
      ${renderCoursesHtml(COURSE_CATALOG_DATA)}
      ${renderFaqsHtml(OFFICIAL_FAQS)}`;
  }

  if (view === 'student-life') {
    return `
      <h1>Student Life, Practical Labs &amp; Campus Community</h1>
      <p>Experience hands-on training at our Westlands, Nairobi campus featuring espresso workstations, drum roasters, a sensory cupping room, botanical horticulture commons, guided farm field trips, and vetted student housing support.</p>
      <p><a href="/admissions">Apply for the Next Intake</a> | <a href="/courses">Explore All 18 Courses</a></p>`;
  }

  if (view === 'resources' && !resourceSlug) {
    return `
      <h1>Agricultural &amp; Coffee Career Guides in Kenya — VIBIT News &amp; Blog</h1>
      <p>Practical educational articles covering agriculture courses, agribusiness opportunities, barista &amp; coffee science in Nairobi, and TVET admissions at VIBIT Agricultural Training College.</p>
      <ul>
        ${AGRICULTURAL_RESOURCES.map(
          (article) => `<li>
            <h2><a href="/resources/${escapeHtml(article.slug)}">${escapeHtml(article.title)}</a></h2>
            <p>${escapeHtml(article.summary)}</p>
          </li>`,
        ).join('\n')}
      </ul>`;
  }

  if (view === 'resources' && resourceSlug) {
    const article = AGRICULTURAL_RESOURCES.find((item) => item.slug === resourceSlug);
    if (article) {
      return `
        <article>
          <h1>${escapeHtml(article.title)}</h1>
          <p>${escapeHtml(article.category)} | Read time: ${escapeHtml(article.readTime)}</p>
          <p>${escapeHtml(article.summary)}</p>
          ${article.content
            .map(
              (sec) => `<section>
                <h2>${escapeHtml(sec.sectionHeading)}</h2>
                ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
                ${
                  sec.bulletPoints?.length
                    ? `<ul>${sec.bulletPoints.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n')}</ul>`
                    : ''
                }
              </section>`,
            )
            .join('\n')}
          ${renderFaqsHtml(article.faqs, 'Article Questions & Answers')}
          <p><a href="/resources">Back to News &amp; Blog</a> | <a href="/admissions">Apply Online</a></p>
        </article>`;
    }
  }

  if (view === 'contact') {
    return `
      <h1>Connect With VIBIT Admissions &amp; Faculty</h1>
      <p>Visit our Westlands campus at ${escapeHtml(INSTITUTION_INFO.fullAddress)} (${escapeHtml(
      INSTITUTION_INFO.poBox,
    )}), call 0708 137992 or 0759 065 090, or email ${escapeHtml(
      INSTITUTION_INFO.email,
    )}.</p>
      <p><a href="${escapeHtml(INSTITUTION_INFO.mapsUrl)}">View on Google Maps</a> | TVETA Registration: ${escapeHtml(
      INSTITUTION_INFO.tvetaRegistrationNumber,
    )}</p>
      ${renderFaqsHtml(OFFICIAL_FAQS)}`;
  }

  if (GEO_LANDING_PAGES[view]) {
    const landing = GEO_LANDING_PAGES[view];
    const matchingCourses = COURSE_CATALOG_DATA.filter((c) => landing.courseIds.includes(c.id));
    return `
      <h1>${escapeHtml(landing.h1)}</h1>
      <p>${escapeHtml(landing.subtitle)}</p>
      <p>${escapeHtml(landing.heroSummary)}</p>
      <ul>
        ${landing.quickFacts
          .map((fact) => `<li><strong>${escapeHtml(fact.label)}:</strong> ${escapeHtml(fact.value)}</li>`)
          .join('\n')}
      </ul>
      ${landing.sections
        .map(
          (sec) => `<section>
            <h2>${escapeHtml(sec.heading)}</h2>
            ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
            ${
              sec.bullets?.length
                ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n')}</ul>`
                : ''
            }
          </section>`,
        )
        .join('\n')}
      ${renderCoursesHtml(matchingCourses)}
      <section>
        <h2>Entry Requirements &amp; Fee Guidance</h2>
        <ul>
          ${landing.entryAndFeesSummary.map((line) => `<li>${escapeHtml(line)}</li>`).join('\n')}
        </ul>
      </section>
      ${renderFaqsHtml(landing.faqs)}
      <section>
        <h2>Related Pathways</h2>
        <ul>
          ${landing.relatedLinks
            .map((l) => `<li><a href="${escapeHtml(l.route)}">${escapeHtml(l.label)}</a>: ${escapeHtml(l.description)}</li>`)
            .join('\n')}
        </ul>
      </section>`;
  }

  // Default Home page SSR HTML
  return `
    <h1>VIBIT Agricultural Training College — Nairobi, Kenya</h1>
    <p>TVETA-registered agricultural, specialty coffee, agribusiness, co-operative management, and hospitality college located at ${escapeHtml(
      INSTITUTION_INFO.fullAddress,
    )}. TVETA Registration Number: ${escapeHtml(INSTITUTION_INFO.tvetaRegistrationNumber)}.</p>
    <section>
      <h2>Four Academic Departments</h2>
      <ul>
        ${INSTITUTION_INFO.departments
          .map(
            (d) =>
              `<li><a href="${escapeHtml(d.route)}">${escapeHtml(d.name)}</a>: ${escapeHtml(
                d.focus,
              )}</li>`,
          )
          .join('\n')}
      </ul>
    </section>
    ${renderCoursesHtml(COURSE_CATALOG_DATA)}
    ${renderFaqsHtml(OFFICIAL_FAQS)}`;
};

const renderHtmlDocument = (
  seo: SeoPage,
  structuredGraph: ReturnType<typeof buildStructuredDataGraph>,
  mainHtml: string,
): string => {
  const pageUrl = seo.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${seo.path}`;
  const pageImage = `${SITE_URL}/og-image.jpg`;
  const robots = seo.isNoIndex
    ? 'noindex, nofollow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

  let html = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(seo.title)}</title>`);

  for (const [key, value] of Object.entries({
    description: seo.description,
    keywords: seo.keywords,
    author: INSTITUTION_INFO.name,
    robots,
    'twitter:card': 'summary_large_image',
    'twitter:title': seo.title,
    'twitter:description': seo.description,
    'twitter:image': pageImage,
    'twitter:url': pageUrl,
  })) {
    html = replaceMeta(html, 'name', key, value);
  }

  for (const [key, value] of Object.entries({
    'og:title': seo.title,
    'og:description': seo.description,
    'og:url': pageUrl,
    'og:type': seo.ogType,
    'og:site_name': INSTITUTION_INFO.name,
    'og:image': pageImage,
    'og:locale': 'en_KE',
  })) {
    html = replaceMeta(html, 'property', key, value);
  }

  html = replaceLink(html, 'canonical', pageUrl);
  html = replaceLink(html, 'alternate', pageUrl, 'en-KE');
  html = replaceLink(html, 'alternate', pageUrl, 'en');
  html = replaceLink(html, 'alternate', pageUrl, 'x-default');

  html = html.replace(
    schemaScriptPattern,
    `<script id="site-structured-data" type="application/ld+json">${serializeJsonLd(
      structuredGraph,
    )}</script>`,
  );

  html = html.replace(
    /<script id="dynamic-page-schema" type="application\/ld\+json">[\s\S]*?<\/script>\s*/g,
    '',
  );

  const ssrShell = `${renderNavHtml()}<main>${renderBreadcrumbsHtml(
    seo,
  )}${mainHtml}</main>${renderFooterHtml()}`;

  html = html.replace(
    /<div id="root">[\s\S]*<\/div>(\s*<\/body>)/i,
    `<div id="root">${ssrShell}</div>$1`,
  );

  return html;
};

const indexableRoutes = getAllIndexableRoutes();

for (const route of indexableRoutes) {
  const graph = buildStructuredDataGraph(route.view, route.resourceSlug);
  const mainHtml = buildMainContentHtml(route.view, route.resourceSlug);
  const html = renderHtmlDocument(route.seo, graph, mainHtml);

  if (route.seo.path === '/') {
    await writeFile(path.join(outputDirectory, 'index.html'), html);
  } else {
    const cleanDir = route.seo.path.replace(/^\/+/, '');
    const routeDirectory = path.join(outputDirectory, cleanDir);
    await mkdir(routeDirectory, { recursive: true });
    await writeFile(path.join(routeDirectory, 'index.html'), html);
  }
}

// Prerender noindex /admin shell so direct navigation loads React admin view
const adminSeo = SEO_PAGES.admin;
const adminHtml = renderHtmlDocument(
  adminSeo,
  buildStructuredDataGraph('admin'),
  '<h1>Registrar Administration Portal</h1><p>Sign in required.</p>',
);
const adminDirectory = path.join(outputDirectory, 'admin');
await mkdir(adminDirectory, { recursive: true });
await writeFile(path.join(adminDirectory, 'index.html'), adminHtml);

// Write real 404.html with noindex
const notFoundSeo: SeoPage = {
  title: 'Page Not Found | VIBIT Agricultural Training College',
  description: 'The requested page could not be found on VIBIT Agricultural Training College.',
  keywords: 'VIBIT Agricultural Training College',
  path: '/404',
  ogType: 'website',
  isNoIndex: true,
};
const notFoundHtml = renderHtmlDocument(
  notFoundSeo,
  buildStructuredDataGraph('home'),
  '<h1>Page Not Found (404)</h1><p>The page you requested does not exist. Visit our <a href="/">Home Page</a>, <a href="/courses">Courses</a>, <a href="/coffee-school-nairobi">Coffee School in Nairobi</a>, or <a href="/admissions">Admissions</a>.</p>',
);
await writeFile(path.join(outputDirectory, '404.html'), notFoundHtml);

// Generate XML Sitemap with all 21 indexable canonical URLs
const today = '2026-12-15';
const getPriority = (routePath: string): string => {
  if (routePath === '/') return '1.0';
  if (['/coffee-school-nairobi', '/courses', '/admissions'].includes(routePath)) return '0.9';
  if (routePath.startsWith('/resources/')) return '0.7';
  return '0.8';
};

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableRoutes
  .map((route) => {
    const loc = route.seo.path === '/' ? `${SITE_URL}/` : `${SITE_URL}${route.seo.path}`;
    const changefreq = route.seo.path === '/' || route.seo.path === '/courses' ? 'weekly' : 'monthly';
    return `  <url>
    <loc>${escapeHtml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${getPriority(route.seo.path)}</priority>
  </url>`;
  })
  .join('\n')}
</urlset>
`;

await writeFile(path.join(outputDirectory, 'sitemap.xml'), sitemapXml);
await writeFile(path.join(publicDirectory, 'sitemap.xml'), sitemapXml);

console.log(
  `Generated ${indexableRoutes.length} indexable prerendered HTML routes, admin shell, 404.html, and sitemap.xml.`,
);
