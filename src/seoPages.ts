export interface SeoPage {
  title: string;
  description: string;
  keywords: string;
  path: string;
  ogType: string;
  breadcrumbName?: string;
  includesCourses?: boolean;
  includesFaq?: boolean;
  isNoIndex?: boolean;
}

export const SITE_URL = 'https://www.vibitagriculturaltrainingcollege.co.ke';

export const SEO_PAGES: Record<string, SeoPage> = {
  home: {
    title: 'VIBIT Agricultural Training College Kenya | Agriculture Courses & Training',
    description: 'VIBIT Agricultural Training College offers practical agricultural education and training in Kenya. Explore agriculture courses, admissions, fees, entry requirements and how to apply.',
    keywords: 'VIBIT Agricultural Training College, agricultural training college Kenya, agricultural college Kenya, agriculture college Nairobi, agriculture courses Kenya, coffee training Kenya, barista training Kenya, barista training Nairobi, agribusiness courses Kenya, coffee technology course Kenya',
    path: '/',
    ogType: 'website',
    includesCourses: true,
    includesFaq: true,
  },
  about: {
    title: 'About VIBIT Agricultural Training College | Nairobi, Kenya',
    description: 'Learn about VIBIT Agricultural Training College in Nairobi, Kenya. TVET-accredited institution specializing in practical agriculture, specialty coffee labs, and agribusiness leadership.',
    keywords: 'about VIBIT Agricultural Training College, accredited agricultural college Nairobi, coffee school Nairobi, agricultural education Kenya, VIBIT college profile',
    path: '/about',
    ogType: 'website',
    breadcrumbName: 'About VIBIT',
    includesFaq: true,
  },
  'coffee-school-nairobi': {
    title: 'Coffee School in Nairobi | Barista, Roasting & Coffee Technology Courses | VIBIT',
    description: 'Accredited Coffee School in Nairobi at Leomar Court, Westlands. Master Barista Skills, Commercial Coffee Roasting, Sensory Cupping, Coffee Technology, and Agribusiness. TVET approved with 85%+ practical lab training.',
    keywords: 'coffee school in Nairobi, coffee school Nairobi, barista training Nairobi, barista course Nairobi, coffee roasting training Nairobi, coffee cupping course Nairobi, coffee technology course Kenya, coffee classes Nairobi, specialty coffee training Westlands, VIBIT coffee school',
    path: '/coffee-school-nairobi',
    ogType: 'website',
    breadcrumbName: 'Coffee School',
    includesFaq: true,
  },
  courses: {
    title: 'Agriculture, Coffee & Agribusiness Courses in Kenya | VIBIT Agricultural Training College',
    description: 'Explore accredited courses in coffee technology, barista skills, commercial coffee roasting, cupping, agronomy, and agribusiness management at VIBIT in Nairobi, Kenya.',
    keywords: 'agriculture courses Kenya, coffee courses Kenya, barista training Nairobi, coffee roasting training Kenya, coffee cupping course Kenya, agribusiness training Kenya, vocational agricultural training Nairobi',
    path: '/courses',
    ogType: 'website',
    breadcrumbName: 'Courses',
    includesCourses: true,
  },
  admissions: {
    title: 'VIBIT Admissions | Courses, Requirements & Application',
    description: 'Apply for upcoming intakes at VIBIT Agricultural Training College. View admission requirements, course schedules, tuition fee structures, and application procedures.',
    keywords: 'VIBIT admissions, agricultural college intake Kenya, coffee school admissions Nairobi, barista course fees Nairobi, agriculture college application Kenya',
    path: '/admissions',
    ogType: 'website',
    breadcrumbName: 'Admissions',
  },
  'student-life': {
    title: 'Student Life, Accommodation & Labs | VIBIT Agricultural Training College Nairobi',
    description: 'Discover student life at VIBIT in Westlands, Nairobi. Explore our specialty coffee sensory labs, commercial roasteries, student housing options, field excursions, and vibrant campus culture.',
    keywords: 'VIBIT student life, Nairobi coffee school campus, agricultural college accommodation Nairobi, Westlands student housing, coffee lab facilities Nairobi, student barista club',
    path: '/student-life',
    ogType: 'website',
    breadcrumbName: 'Student Life',
  },
  resources: {
    title: 'Agricultural Training & Career Guides Kenya | VIBIT Agricultural Training College',
    description: 'Comprehensive agricultural education guides in Kenya. Explore top agriculture courses, agribusiness ventures, coffee & barista careers, entry requirements, and admission steps.',
    keywords: 'agriculture courses in Kenya, agribusiness in Kenya, agricultural careers in Kenya, coffee school Nairobi, barista training Kenya requirements, agriculture college fees Kenya',
    path: '/resources',
    ogType: 'website',
    breadcrumbName: 'News & Blog',
  },
  contact: {
    title: 'Contact VIBIT Agricultural Training College | Nairobi, Kenya',
    description: 'Contact VIBIT Agricultural Training College. Located at Leomar Court, 45 Westlands Road, Nairobi. Call or WhatsApp 0708 137992 / 0759 065 090 or email vbitschoolofcoffeeagribusiness@gmail.com.',
    keywords: 'contact VIBIT Agricultural Training College, VIBIT location Westlands Nairobi, coffee school phone Nairobi, barista training WhatsApp contact, agricultural college address',
    path: '/contact',
    ogType: 'website',
    breadcrumbName: 'Contact',
    includesFaq: true,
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
