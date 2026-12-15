import { AGRICULTURAL_RESOURCES } from './resourcesData';
import { GEO_LANDING_PAGES } from './geoLandingData';

export interface SeoPage {
  title: string;
  description: string;
  keywords: string;
  path: string;
  ogType: 'website' | 'article';
  breadcrumbName?: string;
  breadcrumbParent?: { name: string; path: string };
  includesCourses?: boolean;
  includesFaq?: boolean;
  isNoIndex?: boolean;
  articleSlug?: string;
  geoLandingId?: string;
}

export const SITE_URL = 'https://www.vibitagriculturaltrainingcollege.co.ke';

export const SEO_PAGES: Record<string, SeoPage> = {
  home: {
    title: 'VIBIT Agricultural Training College Kenya | Agriculture & Coffee Courses',
    description:
      'VIBIT Agricultural Training College in Westlands, Nairobi (TVETA Reg: TVATA/PRIVATE/TVC/0158/2026) offers agriculture, agribusiness, barista & coffee courses.',
    keywords:
      'VIBIT Agricultural Training College, agricultural training college Kenya, agricultural college Nairobi, agriculture courses Kenya, coffee school Nairobi, barista training Nairobi, agribusiness courses Kenya, TVET college Westlands',
    path: '/',
    ogType: 'website',
    includesCourses: true,
    includesFaq: true,
  },
  about: {
    title: 'About VIBIT Agricultural Training College | TVETA Registered College Nairobi',
    description:
      'About VIBIT Agricultural Training College, Westlands, Nairobi. TVETA Reg TVATA/PRIVATE/TVC/0158/2026, departments, labs, Coffee Research Institute & World Vision.',
    keywords:
      'about VIBIT Agricultural Training College, TVATA/PRIVATE/TVC/0158/2026, TVETA registered college Nairobi, coffee school Westlands, agricultural college Kenya',
    path: '/about',
    ogType: 'website',
    breadcrumbName: 'About VIBIT',
    includesFaq: true,
  },
  'coffee-school-nairobi': {
    title: 'Coffee School in Nairobi | Barista, Roasting & Coffee Technology | VIBIT',
    description:
      'VIBIT Coffee School in Westlands, Nairobi offers hands-on Barista Skills, Commercial Roasting, Sensory Cupping & Technology, Agronomy, and AI in Coffee.',
    keywords:
      'coffee school in Nairobi, coffee school Westlands, barista training Nairobi, coffee roasting training Nairobi, coffee cupping course Kenya, specialty coffee training Nairobi',
    path: '/coffee-school-nairobi',
    ogType: 'website',
    breadcrumbName: 'Coffee School in Nairobi',
    includesCourses: true,
    includesFaq: true,
  },
  courses: {
    title: 'Agriculture, Coffee, Hospitality & TVET Courses in Kenya | VIBIT',
    description:
      'Explore 18 programmes at VIBIT Nairobi: Barista Skills, Coffee Roasting, Cupping & Technology, General Agriculture, Agripreneurship & Hospitality.',
    keywords:
      'agriculture courses Kenya, coffee courses Kenya, barista training Nairobi, coffee roasting course, agribusiness training Kenya, hospitality courses Nairobi, TVET CDACC courses',
    path: '/courses',
    ogType: 'website',
    breadcrumbName: 'Courses',
    includesCourses: true,
    includesFaq: true,
  },
  admissions: {
    title: 'Admissions at VIBIT Agricultural Training College | Fees, Requirements & Apply',
    description:
      'Apply online to VIBIT Agricultural Training College in Nairobi. View KCSE entry requirements, semester fees, M-Pesa Paybill 542542 & intake dates.',
    keywords:
      'VIBIT admissions, apply VIBIT Agricultural Training College, agricultural college fees Kenya, barista course fees Nairobi, TVET intake Kenya',
    path: '/admissions',
    ogType: 'website',
    breadcrumbName: 'Admissions',
    includesFaq: true,
  },
  'student-life': {
    title: 'Student Life, Labs & Practical Campus | VIBIT Agricultural Training College',
    description:
      'Explore student life at VIBIT Westlands Campus, Nairobi: espresso lab, commercial roastery, SCA cupping room, botanical garden & housing guidance.',
    keywords:
      'VIBIT student life, Nairobi coffee school campus, Westlands student housing guidance, agricultural college labs Nairobi',
    path: '/student-life',
    ogType: 'website',
    breadcrumbName: 'Student Life',
  },
  resources: {
    title: 'Agricultural & Coffee Career Guides Kenya | VIBIT News & Blog',
    description:
      'Educational career guides from VIBIT Agricultural Training College on agriculture courses in Kenya, agribusiness, coffee training in Nairobi & TVET admissions.',
    keywords:
      'agriculture courses in Kenya guide, agribusiness in Kenya, agricultural careers Kenya, coffee training Nairobi guide, how to apply VIBIT',
    path: '/resources',
    ogType: 'website',
    breadcrumbName: 'News & Blog',
  },
  contact: {
    title: 'Contact VIBIT Agricultural Training College | Westlands, Nairobi',
    description:
      'Visit VIBIT at Leomar Court, 45 Westlands Road, Nairobi. Call or WhatsApp 0708 137992 / 0759 065 090 or email vbitschoolofcoffeeagribusiness@gmail.com.',
    keywords:
      'contact VIBIT Agricultural Training College, Leomar Court 45 Westlands Road Nairobi, VIBIT phone number, coffee school Westlands directions',
    path: '/contact',
    ogType: 'website',
    breadcrumbName: 'Contact',
    includesFaq: true,
  },
  'barista-training-nairobi': {
    title: 'Barista Training in Nairobi | 12-Week Espresso & Latte Art Course | VIBIT',
    description:
      'Practical 12-week Coffee Barista Skills course in Westlands, Nairobi (KSh 40,000). Master espresso calibration, milk texturing, latte art, and manual brewing at VIBIT.',
    keywords:
      'barista training in Nairobi, barista course Westlands, coffee barista skills Kenya, barista course fees Nairobi, latte art classes Nairobi',
    path: '/barista-training-nairobi',
    ogType: 'website',
    breadcrumbName: 'Barista Training in Nairobi',
    includesCourses: true,
    includesFaq: true,
    geoLandingId: 'barista-training-nairobi',
  },
  'coffee-technology-courses-kenya': {
    title: 'Coffee Technology Courses in Kenya | Grading, Moisture & Smart Tech | VIBIT',
    description:
      'Study Coffee Cupping & Technology (12 Weeks, KSh 130,000) and Certificate in AI in Coffee Industry (12 Weeks, KSh 60,000) at VIBIT in Westlands, Nairobi.',
    keywords:
      'coffee technology courses in Kenya, coffee quality control training Kenya, green coffee grading Nairobi, AI in coffee industry course, coffee milling science Kenya',
    path: '/coffee-technology-courses-kenya',
    ogType: 'website',
    breadcrumbName: 'Coffee Technology Courses in Kenya',
    includesCourses: true,
    includesFaq: true,
    geoLandingId: 'coffee-technology-courses-kenya',
  },
  'coffee-roasting-and-cupping': {
    title: 'Coffee Roasting & Cupping Courses in Nairobi | Sensory & Drum Roasting | VIBIT',
    description:
      'Train on commercial drum roasters with Artisan/Cropster curve logging (8 Weeks, KSh 80,000) and SCA sensory cupping protocols (12 Weeks, KSh 130,000) at VIBIT Nairobi.',
    keywords:
      'coffee roasting and cupping Nairobi, coffee roasting course Kenya, SCA cupping training Nairobi, Artisan Cropster roasting Kenya',
    path: '/coffee-roasting-and-cupping',
    ogType: 'website',
    breadcrumbName: 'Coffee Roasting and Cupping',
    includesCourses: true,
    includesFaq: true,
    geoLandingId: 'coffee-roasting-and-cupping',
  },
  'agricultural-courses-kenya': {
    title: 'Agricultural Courses in Kenya | General Agriculture & Agronomy | VIBIT',
    description:
      'Enroll in TVET CDACC General Agriculture Level 5 (1 Year, KSh 95,000), Level 6 Diploma (2 Years, KSh 185,000), or Coffee Agronomy (8 Weeks, KSh 60,000) at VIBIT Nairobi.',
    keywords:
      'agricultural courses in Kenya, general agriculture diploma Kenya, general agriculture certificate level 5, agricultural college in Nairobi, coffee agronomy course',
    path: '/agricultural-courses-kenya',
    ogType: 'website',
    breadcrumbName: 'Agricultural Courses in Kenya',
    includesCourses: true,
    includesFaq: true,
    geoLandingId: 'agricultural-courses-kenya',
  },
  'agribusiness-training': {
    title: 'Agribusiness & Agripreneurship Training in Kenya | Levels 3–6 | VIBIT',
    description:
      'Practical Agribusiness training in Kenya: Agripreneurship Levels 3–6 and TVET CDACC Co-operative Management Certificate & Diploma at VIBIT Agricultural Training College.',
    keywords:
      'agribusiness training Kenya, agripreneurship courses Kenya, cooperative management diploma Kenya, agricultural enterprise college Nairobi',
    path: '/agribusiness-training',
    ogType: 'website',
    breadcrumbName: 'Agribusiness Training',
    includesCourses: true,
    includesFaq: true,
    geoLandingId: 'agribusiness-training',
  },
  'hospitality-courses-nairobi': {
    title: 'Hospitality Courses in Nairobi | Food & Beverage & Mixology | VIBIT',
    description:
      'Study hospitality courses in Westlands, Nairobi: Food & Beverage Service (Waiter) Levels 3 & 4, Food & Beverage Management Level 5, Operations Level 6 Diploma, and Mixology.',
    keywords:
      'hospitality courses in Nairobi, food and beverage courses Westlands, waiter course Nairobi, mixology course Kenya, TVET hospitality diploma',
    path: '/hospitality-courses-nairobi',
    ogType: 'website',
    breadcrumbName: 'Hospitality Courses in Nairobi',
    includesCourses: true,
    includesFaq: true,
    geoLandingId: 'hospitality-courses-nairobi',
  },
  'tvet-courses-nairobi': {
    title: 'TVET Courses in Nairobi | CDACC Certificates & Diplomas | VIBIT',
    description:
      'Explore TVET CDACC Level 4–6 programmes at VIBIT Agricultural Training College (TVETA Reg: TVATA/PRIVATE/TVC/0158/2026) in Westlands, Nairobi.',
    keywords:
      'TVET courses in Nairobi, TVET college Westlands, CDACC agricultural courses Kenya, TVETA registered private college Nairobi',
    path: '/tvet-courses-nairobi',
    ogType: 'website',
    breadcrumbName: 'TVET Courses in Nairobi',
    includesCourses: true,
    includesFaq: true,
    geoLandingId: 'tvet-courses-nairobi',
  },
  admin: {
    title: 'Registrar Administration Portal | VIBIT Agricultural Training College',
    description: 'VIBIT Agricultural Training College internal registrar and student administration portal.',
    keywords: 'VIBIT admin portal',
    path: '/admin',
    ogType: 'website',
    isNoIndex: true,
  },
};

export function getSeoForLocation(view: string, resourceSlug?: string | null): SeoPage {
  if (view === 'resources' && resourceSlug) {
    const article = AGRICULTURAL_RESOURCES.find((item) => item.slug === resourceSlug);
    if (article) {
      return {
        title: `${article.title} | VIBIT`,
        description: article.metaDescription,
        keywords: `${article.primaryKeyword}, ${article.category}, VIBIT Agricultural Training College, Kenya`,
        path: `/resources/${article.slug}`,
        ogType: 'article',
        breadcrumbName: article.title,
        breadcrumbParent: { name: 'News & Blog', path: '/resources' },
        includesFaq: article.faqs.length > 0,
        articleSlug: article.slug,
      };
    }
  }

  return SEO_PAGES[view] || SEO_PAGES.home;
}

export function getAllIndexableRoutes(): { view: string; resourceSlug?: string; seo: SeoPage }[] {
  const routes: { view: string; resourceSlug?: string; seo: SeoPage }[] = [];

  for (const [view, seo] of Object.entries(SEO_PAGES)) {
    if (!seo.isNoIndex) {
      routes.push({ view, seo });
    }
  }

  for (const article of AGRICULTURAL_RESOURCES) {
    routes.push({
      view: 'resources',
      resourceSlug: article.slug,
      seo: getSeoForLocation('resources', article.slug),
    });
  }

  return routes;
}

export const GEO_LANDING_KEYS = new Set(Object.keys(GEO_LANDING_PAGES));
