import { COURSE_CATALOG_DATA, INSTITUTION_INFO, OFFICIAL_FAQS } from './catalogData';
import { GEO_LANDING_PAGES } from './geoLandingData';
import { AGRICULTURAL_RESOURCES } from './resourcesData';
import { SITE_URL, getSeoForLocation, type SeoPage } from './seoPages';

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

function normalizePageUrl(pagePath: string): string {
  return pagePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${pagePath}`;
}

function buildOrganizationEntity() {
  return {
    '@type': ['EducationalOrganization', 'CollegeOrUniversity', 'LocalBusiness'],
    '@id': ORG_ID,
    name: INSTITUTION_INFO.name,
    legalName: INSTITUTION_INFO.legalName,
    alternateName: [
      'VIBIT College',
      'VIBIT Agricultural College',
      'VIBIT School of Coffee and Agribusiness',
      'VIBIT Coffee School',
      'VIBIT Coffee School Nairobi',
    ],
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/logo.png`,
    },
    image: `${SITE_URL}/og-image.jpg`,
    description:
      'VIBIT Agricultural Training College is a TVETA-registered private technical and vocational college in Westlands, Nairobi (Reg: TVATA/PRIVATE/TVC/0158/2026) offering practical training in agriculture, agribusiness, specialty coffee, co-operative management, and hospitality.',
    identifier: {
      '@type': 'PropertyValue',
      name: 'TVETA Registration Number',
      value: INSTITUTION_INFO.tvetaRegistrationNumber,
    },
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'TVETA Institution Registration',
      recognizedBy: {
        '@type': 'GovernmentOrganization',
        name: 'Technical and Vocational Education and Training Authority (TVETA Kenya)',
        url: INSTITUTION_INFO.tvetaPortalUrl,
      },
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: INSTITUTION_INFO.streetAddress,
      addressLocality: INSTITUTION_INFO.locality,
      addressRegion: INSTITUTION_INFO.region,
      postalCode: INSTITUTION_INFO.postalCode,
      postOfficeBoxNumber: '14700-00800',
      addressCountry: INSTITUTION_INFO.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: INSTITUTION_INFO.geo.latitude,
      longitude: INSTITUTION_INFO.geo.longitude,
    },
    hasMap: INSTITUTION_INFO.mapsUrl,
    telephone: INSTITUTION_INFO.phones[0].e164,
    contactPoint: INSTITUTION_INFO.phones.map((phone) => ({
      '@type': 'ContactPoint',
      telephone: phone.e164,
      contactType: 'admissions',
      areaServed: 'KE',
      availableLanguage: ['English', 'Swahili'],
    })),
    email: INSTITUTION_INFO.email,
    areaServed: [
      { '@type': 'City', name: 'Nairobi' },
      { '@type': 'Country', name: 'Kenya' },
    ],
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '17:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: 'Saturday',
        opens: '08:00',
        closes: '13:00',
      },
    ],
    department: INSTITUTION_INFO.departments.map((dept) => ({
      '@type': 'EducationalOrganization',
      '@id': `${SITE_URL}${dept.route}#department`,
      name: dept.name,
      description: dept.focus,
      url: `${SITE_URL}${dept.route}`,
      parentOrganization: { '@id': ORG_ID },
    })),
    sameAs: [
      INSTITUTION_INFO.socials.facebook,
      INSTITUTION_INFO.socials.instagram,
      INSTITUTION_INFO.socials.tiktok,
      INSTITUTION_INFO.whatsappUrl,
    ],
  };
}

function buildWebSiteEntity() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: INSTITUTION_INFO.name,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en-KE',
  };
}

function buildCourseNode(course: (typeof COURSE_CATALOG_DATA)[number]) {
  const courseUrl = `${SITE_URL}/courses#${course.id}`;
  return {
    '@type': 'Course',
    '@id': courseUrl,
    name: course.title,
    description: course.description,
    url: courseUrl,
    provider: { '@id': ORG_ID },
    educationalCredentialAwarded: course.certification,
    offers: {
      '@type': 'Offer',
      price: String(course.fees.total ?? course.fees.tuition + (course.fees.labFee || 0) + (course.fees.deposit || 0)),
      priceCurrency: 'KES',
      availability: 'https://schema.org/InStock',
      url: `${SITE_URL}/admissions`,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'OnSite',
      courseSchedule: {
        '@type': 'Schedule',
        repeatFrequency: 'P4M',
      },
      location: {
        '@type': 'Place',
        name: INSTITUTION_INFO.name,
        address: {
          '@type': 'PostalAddress',
          streetAddress: INSTITUTION_INFO.streetAddress,
          addressLocality: 'Nairobi',
          addressRegion: INSTITUTION_INFO.region,
          postalCode: INSTITUTION_INFO.postalCode,
          addressCountry: INSTITUTION_INFO.country,
        },
      },
    },
  };
}

export function buildStructuredDataGraph(view: string, resourceSlug?: string | null) {
  const seo: SeoPage = getSeoForLocation(view, resourceSlug);
  const pageUrl = normalizePageUrl(seo.path);
  const graph: Record<string, unknown>[] = [];

  graph.push(buildOrganizationEntity());
  graph.push(buildWebSiteEntity());

  const breadcrumbItems: Record<string, unknown>[] = [];
  if (seo.breadcrumbName) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE_URL}/`,
    });
    if (seo.breadcrumbParent) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: seo.breadcrumbParent.name,
        item: normalizePageUrl(seo.breadcrumbParent.path),
      });
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 3,
        name: seo.breadcrumbName,
        item: pageUrl,
      });
    } else {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: seo.breadcrumbName,
        item: pageUrl,
      });
    }
  }

  const webPageNode: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: seo.title,
    description: seo.description,
    isPartOf: { '@id': WEBSITE_ID },
    about: { '@id': ORG_ID },
    inLanguage: 'en-KE',
  };

  if (breadcrumbItems.length > 0) {
    const breadcrumbId = `${pageUrl}#breadcrumb`;
    webPageNode.breadcrumb = { '@id': breadcrumbId };
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: breadcrumbItems,
    });
  }

  if (seo.articleSlug) {
    const article = AGRICULTURAL_RESOURCES.find((item) => item.slug === seo.articleSlug);
    if (article) {
      graph.push({
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: seo.title,
        description: seo.description,
        isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': ORG_ID },
        breadcrumb: breadcrumbItems.length > 0 ? { '@id': `${pageUrl}#breadcrumb` } : undefined,
        inLanguage: 'en-KE',
      });
      graph.push({
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        headline: article.title,
        description: article.metaDescription,
        articleSection: article.category,
        keywords: article.primaryKeyword,
        datePublished: '2026-08-01',
        dateModified: '2026-12-01',
        inLanguage: 'en-KE',
        image: `${SITE_URL}/og-image.jpg`,
        mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
        author: {
          '@type': 'EducationalOrganization',
          '@id': ORG_ID,
          name: INSTITUTION_INFO.name,
        },
        publisher: { '@id': ORG_ID },
      });

      if (article.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          mainEntity: article.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        });
      }

      return {
        '@context': 'https://schema.org',
        '@graph': graph,
      };
    }
  }

  graph.push(webPageNode);

  // Course structured data aligned to visible page content
  if (seo.geoLandingId && GEO_LANDING_PAGES[seo.geoLandingId]) {
    const landing = GEO_LANDING_PAGES[seo.geoLandingId];
    const matchingCourses = COURSE_CATALOG_DATA.filter((course) =>
      landing.courseIds.includes(course.id)
    );
    matchingCourses.forEach((course) => graph.push(buildCourseNode(course)));

    if (landing.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${pageUrl}#faq`,
        mainEntity: landing.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }
  } else if (view === 'coffee-school-nairobi') {
    COURSE_CATALOG_DATA.filter((course) => course.department === 'coffee').forEach((course) =>
      graph.push(buildCourseNode(course))
    );
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: OFFICIAL_FAQS.filter((faq) =>
        ['faq-location', 'faq-barista-training', 'faq-coffee-roasting', 'faq-coffee-tech', 'faq-practical-training', 'faq-how-to-apply'].includes(faq.id)
      ).map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  } else if (view === 'courses') {
    COURSE_CATALOG_DATA.forEach((course) => graph.push(buildCourseNode(course)));
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: OFFICIAL_FAQS.filter((faq) =>
        ['faq-what-courses', 'faq-course-duration', 'faq-course-fees', 'faq-qualifications', 'faq-entry-requirements'].includes(faq.id)
      ).map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  } else if (view === 'home') {
    ['barista-skills', 'coffee-roasting', 'coffee-cupping-technology', 'general-agriculture-level-5', 'agripreneurship-level-5', 'cooperative-management-diploma', 'food-beverage-production-level-5'].forEach((id) => {
      const course = COURSE_CATALOG_DATA.find((item) => item.id === id);
      if (course) graph.push(buildCourseNode(course));
    });
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: OFFICIAL_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  } else if (seo.includesFaq) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: OFFICIAL_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
