export interface GeoLandingSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface GeoLandingFaq {
  question: string;
  answer: string;
}

export interface GeoLandingPage {
  id: string;
  path: string;
  breadcrumbName: string;
  kicker: string;
  h1: string;
  subtitle: string;
  heroSummary: string;
  heroImageKey:
    | 'barista'
    | 'coffee-tech'
    | 'roasting-cupping'
    | 'agriculture'
    | 'agribusiness'
    | 'hospitality'
    | 'tvet';
  heroImageAlt: string;
  quickFacts: { label: string; value: string }[];
  courseIds: string[];
  sections: GeoLandingSection[];
  entryAndFeesSummary: string[];
  faqs: GeoLandingFaq[];
  relatedLinks: { route: string; label: string; description: string }[];
}

export const GEO_LANDING_PAGES: Record<string, GeoLandingPage> = {
  'barista-training-nairobi': {
    id: 'barista-training-nairobi',
    path: '/barista-training-nairobi',
    breadcrumbName: 'Barista Training in Nairobi',
    kicker: 'Westlands Specialty Coffee Stage · TVET Reg: TVATA/PRIVATE/TVC/0158/2026',
    h1: 'Barista Training in Nairobi at VIBIT Agricultural Training College',
    subtitle: 'Practical 12-week Coffee Barista Skills training at Leomar Court, 45 Westlands Road, Nairobi.',
    heroSummary:
      'Learn commercial espresso extraction, grinder calibration, milk micro-foam texturing, free-pour latte art, and manual filter brewing on industry-grade equipment in Westlands, Nairobi.',
    heroImageKey: 'barista',
    heroImageAlt: 'Student barista calibrating commercial espresso machine at VIBIT Coffee School in Westlands, Nairobi',
    quickFacts: [
      { label: 'Duration', value: '12 Weeks (Full-Time or Weekend)' },
      { label: 'Published Fee', value: 'KSh 40,000 Total Tuition' },
      { label: 'Qualification', value: 'TVET Approved Level 3 Certificate' },
      { label: 'Location', value: '45 Westlands Rd, Nairobi' },
    ],
    courseIds: ['barista-skills', 'mixology', 'coffee-roasting'],
    sections: [
      {
        heading: 'Hands-On Espresso Calibration & Café Bar Operations',
        paragraphs: [
          'Effective barista training in Nairobi requires continuous time behind commercial multi-boiler espresso machines and stepless grinders rather than classroom slides. At VIBIT Agricultural Training College in Westlands, trainees practice daily on commercial espresso bars alongside experienced beverage instructors.',
          'Each learner practices dialing in dose-to-yield ratios, adjusting burr settings for humidity and roast profile changes, diagnosing channeling, and maintaining consistent extraction times during simulated peak-hour drink tickets.',
        ],
        bullets: [
          'Espresso extraction science: brew ratios (1:2 to 1:2.5), 9-bar pressure profiling, and refractometer checks',
          'Precision dosing and grind calibration using commercial stepless espresso and brew grinders',
          'Milk chemistry, controlled steam wand texturing, micro-foam gloss, and temperature discipline (60°C–65°C)',
          'Free-pour latte art patterns including Heart, Tulip, Rosetta, and café presentation consistency',
          'Manual brewing mastery: Hario V60 pour-over, Chemex, AeroPress, French Press, and Syphon',
          'Daily espresso group-head backflushing, grinder burrs sanitation, and food-safe bar hygiene',
        ],
      },
      {
        heading: 'Who Should Enroll in Nairobi Barista Classes?',
        paragraphs: [
          'The 12-week Coffee Barista Skills certificate is structured with accessible entry criteria for KCSE graduates, hospitality servers, aspiring specialty café founders, and working staff seeking weekday or modular weekend shifts.',
          'Students preparing for hospitality employment in Nairobi hotels, specialty coffee bars, or international cruise and Gulf hospitality placements benefit from combining Barista Skills with Mixology or Food & Beverage Service.',
        ],
      },
    ],
    entryAndFeesSummary: [
      'Open entry to school leavers, hospitality workers, and coffee enthusiasts (KCSE certificate or equivalent prior learning recommended).',
      'Published programme fee is KSh 40,000, payable through M-Pesa Paybill 542542 (Account 303406) or I&M Bank Sarit Centre Branch.',
      'Additional trainee items: 2 long-sleeved barista shirts (branded at college), farm visit facilitation (KES 5,000 for field trips), and standard stationery.',
    ],
    faqs: [
      {
        question: 'How much is barista training in Nairobi at VIBIT?',
        answer: 'The 12-week Coffee Barista Skills Level 3 Certificate fee at VIBIT is KSh 40,000, excluding uniform shirts, stationery, and optional farm tour fees.',
      },
      {
        question: 'Do I need prior café experience before joining barista classes?',
        answer: 'No prior experience is required. Training starts with espresso machine safety, grinder fundamentals, and milk steaming before progressing to latte art and manual brewing.',
      },
      {
        question: 'Can I take weekend barista classes in Westlands?',
        answer: 'Yes. VIBIT schedules both Full-Time (Monday–Friday) cohorts and Modular Weekend shifts to accommodate students and working hospitality staff.',
      },
    ],
    relatedLinks: [
      { route: '/coffee-school-nairobi', label: 'Coffee School in Nairobi', description: 'Explore the full farm-to-cup coffee department curriculum.' },
      { route: '/coffee-roasting-and-cupping', label: 'Coffee Roasting & Cupping', description: 'Advance into drum roasting thermodynamics and sensory cupping.' },
      { route: '/admissions', label: 'Apply Online & View Payment Details', description: 'Start your application or calculate tuition.' },
    ],
  },

  'coffee-technology-courses-kenya': {
    id: 'coffee-technology-courses-kenya',
    path: '/coffee-technology-courses-kenya',
    breadcrumbName: 'Coffee Technology Courses in Kenya',
    kicker: 'Quality Control, Milling Science & Smart Coffee Tech · Nairobi',
    h1: 'Coffee Technology Courses in Kenya',
    subtitle: 'Technical green-bean grading, sensory laboratory diagnostics, and digital coffee quality training in Westlands, Nairobi.',
    heroSummary:
      'Develop verifiable laboratory and milling competencies across green coffee physical grading, moisture & water activity analysis, SCA sensory protocols, and computer-vision quality workflows.',
    heroImageKey: 'coffee-tech',
    heroImageAlt: 'Coffee technology cupping and quality control laboratory at VIBIT Nairobi',
    quickFacts: [
      { label: 'Core Programmes', value: 'Cupping & Tech + AI in Coffee' },
      { label: 'Duration', value: '12 Weeks Each' },
      { label: 'Location', value: 'Westlands, Nairobi' },
      { label: 'Partner Alignment', value: 'Coffee Research Institute (CRTI)' },
    ],
    courseIds: ['coffee-cupping-technology', 'ai-coffee-industry', 'coffee-agronomy'],
    sections: [
      {
        heading: 'Physical Green Bean Grading & Milling Quality Control',
        paragraphs: [
          'Kenya’s specialty coffee reputation rests on strict grading discipline across washed Arabica lots from Nyeri, Kirinyaga, Murang’a, Kiambu, and Mount Elgon. Coffee Technology training at VIBIT prepares quality control officers, cooperative sample-room staff, and export technicians to verify lot consistency accurately.',
          'Training integrates physical green-coffee evaluation under standardized lighting with laboratory instrumentation for density, screen-size distribution, and post-harvest moisture stability.',
        ],
        bullets: [
          'Kenya Coffee Directorate physical screen sizing (AA, AB, PB, C, TT, T) and sample preparation',
          'Primary and secondary defect identification under Specialty Coffee Association guidelines',
          'Moisture percentage (target 10.5%–11.5%) and water activity (aw) testing using calibrated meters',
          'Dry milling stages: hulling, pneumatic destoning, gravity separation, and optical sorting principles',
          'Export lot documentation, GrainPro hermetic packaging checks, and cooperative sample validation',
        ],
      },
      {
        heading: 'Applied Digital & AI Tools Across the Coffee Supply Chain',
        paragraphs: [
          'Modern coffee mills and specialty exporters increasingly combine sensory cupping with digital telemetry, automated roast logging, optical defect detection, and traceability platforms. Our Certificate in AI in Coffee Industry complements traditional cupping by equipping graduates to work with digital mill analytics and IoT microclimate tools.',
        ],
      },
    ],
    entryAndFeesSummary: [
      'Coffee Cupping & Technology (12 Weeks): KSh 130,000 — requires secondary school certificate (KCSE D+ or equivalent) or relevant coffee quality interest.',
      'Certificate in AI in Coffee Industry (12 Weeks, Weekend Hybrid): KSh 60,000 — open to coffee professionals, roasters, agronomists, and students with basic computer literacy.',
      'Supported by field visits to wet mills, commercial dry mills, and the Nairobi Coffee Exchange.',
    ],
    faqs: [
      {
        question: 'What is covered in Coffee Technology courses at VIBIT?',
        answer: 'Coffee Technology covers green coffee physical defect grading, screen sizing, moisture and water-activity measurement, dry milling mechanics, SCA sensory triangulation, and digital quality traceability.',
      },
      {
        question: 'Who should take Coffee Cupping & Technology vs. AI in Coffee Industry?',
        answer: 'Coffee Cupping & Technology focuses on laboratory quality assurance, green bean grading, and SCA cupping scores, while AI in Coffee Industry trains coffee professionals on optical defect sorting, IoT telemetry, and roast profile analytics.',
      },
    ],
    relatedLinks: [
      { route: '/coffee-roasting-and-cupping', label: 'Coffee Roasting & Cupping', description: 'Combine laboratory QC with drum roasting mastery.' },
      { route: '/agricultural-courses-kenya', label: 'Agricultural Courses in Kenya', description: 'Explore agronomy and TVET General Agriculture diplomas.' },
      { route: '/admissions', label: 'Admissions & Intakes', description: 'Enroll for upcoming January, May, September, or monthly cohorts.' },
    ],
  },

  'coffee-roasting-and-cupping': {
    id: 'coffee-roasting-and-cupping',
    path: '/coffee-roasting-and-cupping',
    breadcrumbName: 'Coffee Roasting and Cupping',
    kicker: 'Production Roastery & Sensory Evaluation Lab · Westlands, Nairobi',
    h1: 'Coffee Roasting and Cupping Courses in Nairobi',
    subtitle: 'Master drum roaster thermodynamics, Rate of Rise (RoR) curve logging, and standardized SCA cupping protocols.',
    heroSummary:
      'Train directly on commercial drum roasters and calibrated SCA cupping benches in Westlands, Nairobi—connecting roast heat-transfer decisions to objective cup cleanliness, acidity, sweetness, and body.',
    heroImageKey: 'roasting-cupping',
    heroImageAlt: 'Commercial drum coffee roaster and cupping evaluation station at VIBIT Nairobi',
    quickFacts: [
      { label: 'Coffee Roasting', value: '8 Weeks · KSh 80,000' },
      { label: 'Cupping & Tech', value: '12 Weeks · KSh 130,000' },
      { label: 'Software', value: 'Artisan & Cropster Logging' },
      { label: 'Schedule', value: 'Day, Evening & Weekend Tracks' },
    ],
    courseIds: ['coffee-roasting', 'coffee-cupping-technology', 'barista-skills'],
    sections: [
      {
        heading: 'Thermodynamics, Roast Curve Logging & Defect Prevention',
        paragraphs: [
          'Consistent specialty roasting transforms raw green coffee potential into repeatable flavor without scorching, tipping, or baking. In our 8-week Coffee Roasting programme, students operate drum roasters while logging bean probe temperature, exhaust temperature, gas adjustments, and airflow.',
          'Every roast batch moves straight to the cupping table so trainees verify how drying phase duration, Maillard progression, and Development Time Ratio (DTR) alter flavor clarity.',
        ],
        bullets: [
          'Conduction, convection, and radiant heat transfer inside commercial drum roasters',
          'Tracking Yellowing, Maillard browning, First Crack exothermic shift, and Rate of Rise (RoR)',
          'Artisan and Cropster roast-curve recording for repeatable production profiles',
          'Filter roast vs. espresso roast development strategies for Kenyan washed AA/AB coffees',
          'Diagnosing roast defects: under-developed grassy notes, baked flatness, scorching, and tipping',
        ],
      },
      {
        heading: 'SCA Sensory Cupping Protocols & Triangulation',
        paragraphs: [
          'Sensory calibration is essential for both roasters and green buyers. At VIBIT’s Sensory & Cupping Lab, trainees practice blind cupping tables prepared to SCA water TDS, grind particle size, and sample roast Agtron color ranges—building disciplined sensory vocabulary and defect-spotting accuracy.',
        ],
      },
    ],
    entryAndFeesSummary: [
      'Coffee Roasting (8 Weeks): KSh 80,000 — VIBIT Certificate in Coffee Roasting Technology; open to baristas, café owners, roastery staff, and coffee entrepreneurs.',
      'Coffee Cupping & Technology (12 Weeks): KSh 130,000 — TVET Certificate in Coffee Cupping, Technology & Sensory Quality Control; requires KCSE D+ or equivalent.',
    ],
    faqs: [
      {
        question: 'Does VIBIT teach Cropster or Artisan roast logging software?',
        answer: 'Yes. The Coffee Roasting course integrates Artisan and Cropster roast-profile logging alongside physical drum operation and sample roasting.',
      },
      {
        question: 'Can experienced baristas take roasting and cupping without retaking basic barista skills?',
        answer: 'Yes. Experienced baristas and café owners can enroll directly into Coffee Roasting (8 Weeks) or Coffee Cupping & Technology (12 Weeks).',
      },
    ],
    relatedLinks: [
      { route: '/coffee-technology-courses-kenya', label: 'Coffee Technology Courses', description: 'Focus on green bean defect grading and moisture science.' },
      { route: '/barista-training-nairobi', label: 'Barista Training in Nairobi', description: 'Pair roasting skills with espresso calibration.' },
      { route: '/admissions', label: 'Apply for Roasting or Cupping', description: 'Check monthly rolling intake dates.' },
    ],
  },

  'agricultural-courses-kenya': {
    id: 'agricultural-courses-kenya',
    path: '/agricultural-courses-kenya',
    breadcrumbName: 'Agricultural Courses in Kenya',
    kicker: 'TVET CDACC Levels 5 & 6 + Coffee Agronomy · Nairobi',
    h1: 'Agricultural Courses in Kenya at VIBIT Agricultural Training College',
    subtitle: 'TVET CDACC General Agriculture Certificates and Diplomas alongside specialized Coffee Agronomy in Nairobi.',
    heroSummary:
      'Build practical competence in crop production, livestock husbandry, soil fertility science, irrigation engineering, farm budgeting, and specialty crop agronomy under TVET-registered instruction.',
    heroImageKey: 'agriculture',
    heroImageAlt: 'Agricultural students examining crop soil and coffee nursery specimens at VIBIT',
    quickFacts: [
      { label: 'Level 5 Certificate', value: '1 Year · KSh 95,000 Total' },
      { label: 'Level 6 Diploma', value: '2 Years · KSh 185,000 Total' },
      { label: 'Coffee Agronomy', value: '8 Weeks · KSh 60,000' },
      { label: 'TVETA Reg No', value: 'TVATA/PRIVATE/TVC/0158/2026' },
    ],
    courseIds: ['general-agriculture-level-5', 'general-agriculture-level-6', 'coffee-agronomy'],
    sections: [
      {
        heading: 'TVET CDACC General Agriculture Level 5 & Level 6 Pathways',
        paragraphs: [
          'VIBIT Agricultural Training College delivers competency-based General Agriculture programmes structured around Kenya’s TVET CDACC occupational standards. Rather than passive theory alone, students spend 70%–75% of training hours on practical field plots, nursery management, livestock nutrition calculations, soil diagnostics, and agricultural machinery operations.',
          'Clear progression allows candidates with KCSE D (Plain) to complete Level 5 in one academic year (3 semesters) and advance into the 2-year Level 6 National Diploma alongside direct KCSE C- entrants.',
        ],
        bullets: [
          'Crop production systems, seed technology, and agroforestry water conservation',
          'Soil fertility management, pH balancing, organic composting, and micro-element diagnostics',
          'Livestock husbandry, dairy management basics, feed formulation, and animal health',
          'Farm structures, agricultural irrigation engineering, and farm implements operation',
          'Agricultural economics, farm record keeping, enterprise appraisal, and extension practice',
        ],
      },
      {
        heading: 'Specialized Coffee Agronomy & Research Alignment',
        paragraphs: [
          'For growers, nursery operators, and cooperative extension staff focused on Kenya’s flagship cash crop, our 8-week Coffee Agronomy programme covers SL28, SL34, Ruiru 11, and Batian cultivars, grafting, pruning systems, and integrated management of Coffee Berry Disease (CBD) and Coffee Leaf Rust (CLR) in alignment with Coffee Research Institute (CRTI) practices.',
        ],
      },
    ],
    entryAndFeesSummary: [
      'General Agriculture Level 5 (1 Year / 3 Semesters): KCSE D (Plain) or Level 4 Agriculture. Total Fee KSh 95,000 (Sem 1: KSh 40,000 [Reg 2k + Tuition 35k + Practical 3k]; Sem 2: KSh 30,000; Sem 3: KSh 25,000).',
      'General Agriculture Level 6 (2 Years / 6 Semesters): KCSE C- (Minus) or Level 5 Agriculture. Total Fee KSh 185,000.',
      'Coffee Agronomy (8 Weeks): KCSE D (Plain) or farming background. Tuition KSh 60,000.',
    ],
    faqs: [
      {
        question: 'What grade is required for General Agriculture Level 5 and Level 6?',
        answer: 'General Agriculture Level 5 requires a KCSE mean grade of D (Plain) or Level 4 Agriculture, while General Agriculture Level 6 Diploma requires KCSE C- (Minus) or a Level 5 Certificate.',
      },
      {
        question: 'Do agricultural courses include field visits and attachment?',
        answer: 'Yes. Agriculture students participate in structured farm visits (KES 5,000 tour levy) and complete a 3-month industrial attachment depending on course level.',
      },
    ],
    relatedLinks: [
      { route: '/agribusiness-training', label: 'Agribusiness Training (Levels 3–6)', description: 'Focus on agricultural enterprise finance, cooperatives, and export trade.' },
      { route: '/tvet-courses-nairobi', label: 'TVET Courses in Nairobi', description: 'Compare all CDACC Level 4–6 vocational pathways.' },
      { route: '/admissions', label: 'Admissions & Fee Calculator', description: 'Review semester breakdowns and apply online.' },
    ],
  },

  'agribusiness-training': {
    id: 'agribusiness-training',
    path: '/agribusiness-training',
    breadcrumbName: 'Agribusiness Training',
    kicker: 'Agripreneurship Levels 3–6 & Co-operative Management · Kenya',
    h1: 'Agribusiness & Agripreneurship Training in Kenya',
    subtitle: 'Commercial farm enterprise management, cooperative governance, SACCO finance, and agricultural export trade.',
    heroSummary:
      'Equip yourself to run profitable farms, agricultural cooperatives, and export enterprises through structured Agripreneurship (Levels 3–6) and Co-operative Management (Levels 5–6) programmes.',
    heroImageKey: 'agribusiness',
    heroImageAlt: 'Agribusiness management and coffee cooperative sorting operations training at VIBIT',
    quickFacts: [
      { label: 'Agripreneurship', value: 'Levels 3, 4, 5 & 6' },
      { label: 'Co-op Management', value: 'TVET CDACC Levels 5 & 6' },
      { label: 'Fee Range', value: 'KSh 35,000 – KSh 180,000' },
      { label: 'Main Intakes', value: 'January, May & September' },
    ],
    courseIds: [
      'agripreneurship-level-3',
      'agripreneurship-level-4',
      'agripreneurship-level-5',
      'agripreneurship-level-6',
      'cooperative-management-cert',
      'cooperative-management-diploma',
    ],
    sections: [
      {
        heading: 'From Subsistence Farming to Bankable Agribusiness Enterprises',
        paragraphs: [
          'Modern agriculture rewards operators who understand cost accounting, commodity value addition, buyer contracts, and supply chain logistics as thoroughly as crop yields. VIBIT’s tiered Agripreneurship curriculum progresses logically from foundational enterprise setup (Level 3) and market development (Level 4) to commercial export value chains and investment planning (Levels 5 & 6).',
        ],
        bullets: [
          'Commercial farm business modeling, enterprise budgeting, and taxation compliance',
          'Agricultural commodity value addition, traceability, and export shipping documentation',
          'Price risk awareness, cooperative buyer negotiations, and direct-trade economics',
          'Digital Direct Settlement Systems (DSS), SACCO financial controls, and audit preparation',
        ],
      },
      {
        heading: 'Co-operative Governance & SACCO Leadership',
        paragraphs: [
          'Farmer cooperatives remain central to coffee, dairy, and horticultural marketing across Kenya’s 47 counties. Our TVET CDACC Certificate (Level 5) and Diploma (Level 6) in Co-operative Management develop leaders skilled in cooperative law, member equity administration, fiduciary auditing, and agricultural extension coordination.',
        ],
      },
    ],
    entryAndFeesSummary: [
      'Agripreneurship Level 3: Total KSh 35,000 (Reg KSh 5,000 + Tuition KSh 25,000 + Practical KSh 5,000) — open entry.',
      'Agripreneurship Level 4 (2 Semesters): Total KSh 65,000.',
      'Agripreneurship Level 5 (1 Year) & Co-operative Management Certificate: Total Tuition KSh 90,000 each.',
      'Agripreneurship Level 6 (2 Years) & Co-operative Management Diploma: Total Tuition KSh 180,000 each.',
    ],
    faqs: [
      {
        question: 'What is the difference between General Agriculture and Agripreneurship?',
        answer: 'General Agriculture focuses deeply on crop husbandry, livestock production, soil science, and irrigation engineering, while Agripreneurship focuses on business planning, bookkeeping, cooperative finance, agricultural marketing, and export supply chains.',
      },
      {
        question: 'Can farmers without KCSE C- enroll in agribusiness training?',
        answer: 'Yes. Candidates can enter at Agripreneurship Level 3 (open entry) or Level 5 (KCSE D Plain) and build steadily toward Level 6 Diploma qualification.',
      },
    ],
    relatedLinks: [
      { route: '/agricultural-courses-kenya', label: 'Agricultural Courses in Kenya', description: 'Explore TVET General Agriculture & Coffee Agronomy.' },
      { route: '/coffee-school-nairobi', label: 'Coffee School in Nairobi', description: 'Combine agribusiness management with coffee value addition.' },
      { route: '/admissions', label: 'Admissions & Installments', description: 'View semester schedules and apply today.' },
    ],
  },

  'hospitality-courses-nairobi': {
    id: 'hospitality-courses-nairobi',
    path: '/hospitality-courses-nairobi',
    breadcrumbName: 'Hospitality Courses in Nairobi',
    kicker: 'Food & Beverage Production, Dining Service & Mixology · Westlands',
    h1: 'Hospitality Courses in Nairobi at VIBIT',
    subtitle: 'TVET CDACC Food & Beverage Service (Waiter), Management, Operations, Mixology, and Barista training in Westlands.',
    heroSummary:
      'Prepare for careers in hotels, restaurants, lodges, catering enterprises, and specialty lounges with practical commercial kitchen, dining service, and craft beverage training.',
    heroImageKey: 'hospitality',
    heroImageAlt: 'Hospitality food and beverage dining service training at VIBIT Nairobi',
    quickFacts: [
      { label: 'Short Tracks', value: 'Waiter L3 (3 Mo) · Mixology (12 Wk)' },
      { label: 'Waiter Level 4', value: '6 Months (TVET CDACC) · KSh 65,000' },
      { label: 'F&B Level 5 / 6', value: '1 Yr (KSh 90k) · 2 Yr (KSh 180k)' },
      { label: 'Campus', value: 'Westlands, Nairobi' },
    ],
    courseIds: [
      'food-beverage-management-level-2',
      'food-beverage-management-level-4',
      'food-beverage-production-level-5',
      'food-beverage-management-level-6',
      'mixology',
      'barista-skills',
    ],
    sections: [
      {
        heading: 'Progressive Hospitality & Food & Beverage Career Ladder',
        paragraphs: [
          'Hospitality employers in Nairobi and across East Africa prioritize staff who can step straight onto a dining floor, commercial kitchen, or beverage counter with confidence. VIBIT offers a clear ladder from fast-track entry certificates up to executive Level 6 Diploma leadership.',
        ],
        bullets: [
          'Food & Beverage Service (Waiter) Level 3 (3 Months, KSh 35,000): table setting, tray balance, guest service sequence, and hygiene',
          'Food & Beverage Service (Waiter) Level 4 (6 Months TVET CDACC, KSh 65,000): silver service, wine protocols, POS billing, and station supervision',
          'Food & Beverage Management Level 5 (1 Year TVET CDACC, KSh 90,000): hot & cold culinary foundations, food costing, HACCP safety, and menu engineering',
          'Food & Beverage Operations Level 6 Diploma (2 Years TVET CDACC, KSh 180,000): P&L accounting, ISO 22000 compliance, labor regulations, and banquet operations',
          'Mixology (12 Weeks, KSh 45,000) & Coffee Barista Skills (12 Weeks, KSh 40,000): specialty non-alcoholic/craft beverages and espresso bar mastery',
        ],
      },
      {
        heading: 'Practical Training Standards & Uniform Requirements',
        paragraphs: [
          'To reflect real hospitality industry grooming and workplace safety, Mixology trainees use branded black aprons and Barista trainees use branded long-sleeved shirts arranged through the school, alongside national TVET CDACC examination booking for examinable levels.',
        ],
      },
    ],
    entryAndFeesSummary: [
      'Waiter Level 3 & Mixology: Minimum age 18 years, open entry for motivated hospitality starters.',
      'Waiter Level 4: KCSE D (Plain) or Level 3 Certificate.',
      'F&B Management Level 5: KCSE D+ or C- or Level 4; F&B Operations Level 6 Diploma: KCSE C- (Minus) or Level 5.',
    ],
    faqs: [
      {
        question: 'How long is the Waiter & Restaurant Service course in Nairobi?',
        answer: 'Food and Beverage Service (Waiter) Level 3 takes 3 months (KSh 35,000), while the supervisory TVET CDACC Waiter Level 4 programme takes 6 months across 2 semesters (KSh 65,000).',
      },
      {
        question: 'Does VIBIT offer both Food & Beverage Management Level 5 and Diploma Level 6?',
        answer: 'Yes. Level 5 runs for 1 year (KSh 90,000 total across 3 semesters) and Level 6 runs for 2 years (KSh 180,000 total across 6 semesters).',
      },
    ],
    relatedLinks: [
      { route: '/barista-training-nairobi', label: 'Barista Training in Nairobi', description: 'Add specialty coffee & latte art skills to your hospitality CV.' },
      { route: '/tvet-courses-nairobi', label: 'TVET Courses in Nairobi', description: 'Inspect all CDACC Level 4–6 national programmes.' },
      { route: '/admissions', label: 'Online Admissions Portal', description: 'Apply now for monthly or semester intakes.' },
    ],
  },

  'tvet-courses-nairobi': {
    id: 'tvet-courses-nairobi',
    path: '/tvet-courses-nairobi',
    breadcrumbName: 'TVET Courses in Nairobi',
    kicker: 'TVETA Registered: TVATA/PRIVATE/TVC/0158/2026 · Westlands',
    h1: 'TVET Courses in Nairobi at VIBIT Agricultural Training College',
    subtitle: 'Competency-based TVET CDACC Certificates and National Diplomas alongside approved short vocational courses.',
    heroSummary:
      'Study under a licensed TVETA college in Westlands offering TVET CDACC Level 4–6 programmes in General Agriculture, Co-operative Management, Agripreneurship, and Food & Beverage Operations.',
    heroImageKey: 'tvet',
    heroImageAlt: 'TVET registered college trainees in practical vocational study at VIBIT Nairobi',
    quickFacts: [
      { label: 'TVETA Reg No', value: 'TVATA/PRIVATE/TVC/0158/2026' },
      { label: 'CDACC Levels', value: 'Level 4, Level 5 & Level 6' },
      { label: 'Main Intakes', value: 'January, May & September' },
      { label: 'Campus', value: 'Leomar Court, Westlands' },
    ],
    courseIds: [
      'general-agriculture-level-5',
      'general-agriculture-level-6',
      'cooperative-management-cert',
      'cooperative-management-diploma',
      'food-beverage-production-level-5',
      'food-beverage-management-level-6',
      'food-beverage-management-level-4',
    ],
    sections: [
      {
        heading: 'Verified TVETA Registration & Competency-Based Curriculum',
        paragraphs: [
          'VIBIT Agricultural Training College operates under Registration Number TVATA/PRIVATE/TVC/0158/2026 in Westlands, Nairobi. Our formal certificate and diploma tracks follow Kenya’s TVET Competency-Based Education and Training (CBET) and CDACC assessment standards.',
          'Prospective students, parents, and employers can independently review Kenya’s registered TVET institutions through the official TVETA portal (tveta.go.ke) and Management Information System (mis.tveta.go.ke).',
        ],
        bullets: [
          'TVET CDACC Level 6 National Diplomas (2 Years): General Agriculture, Agripreneurship, Co-operative Management, and Food & Beverage Operations',
          'TVET CDACC Level 5 Certificates (1 Year): General Agriculture, Agripreneurship, Co-operative Management, and Food & Beverage Management',
          'TVET CDACC Level 4 Certificate (6 Months): Food and Beverage Service (Waiter) Level 4',
          'TVET Approved Level 3 Certificates: Coffee Barista Skills, Coffee Agronomy, Coffee Cupping & Technology, Mixology, and Food & Beverage Service Level 3',
        ],
      },
      {
        heading: 'Distinction Between CDACC Programmes and Institutional Short Courses',
        paragraphs: [
          'For clarity and academic transparency: national Level 4, Level 5, and Level 6 qualifications require TVET CDACC national assessment registration (with exam fees payable when booking national examinations) and formal KCSE entry grades. Institutional professional short courses such as Coffee Roasting Technology (8 Weeks) and AI in Coffee Industry (12 Weeks) are industry-focused skills certificates awarded directly by VIBIT.',
        ],
      },
    ],
    entryAndFeesSummary: [
      'KCSE C- (Minus) or Level 5 Certificate qualifies for Level 6 National Diplomas (2 Years, KSh 180,000–185,000).',
      'KCSE D (Plain) or D+ qualifies for Level 5 National Certificates (1 Year, KSh 90,000–95,000).',
      'TVET CDACC examination fees, 3-month industrial attachment (where applicable), and required stationery items apply per published admissions policy.',
    ],
    faqs: [
      {
        question: 'What is VIBIT Agricultural Training College’s TVETA registration number?',
        answer: 'VIBIT Agricultural Training College is registered under TVETA Registration Number TVATA/PRIVATE/TVC/0158/2026 at Leomar Court, 45 Westlands Road, Nairobi.',
      },
      {
        question: 'Are TVET CDACC exam fees included in tuition?',
        answer: 'No. As detailed on our Admissions page, TVET CDACC national examination fees are payable separately during official examination booking periods.',
      },
    ],
    relatedLinks: [
      { route: '/about', label: 'About VIBIT & TVETA Record', description: 'Inspect our TVETA listing details, departments, and leadership.' },
      { route: '/agricultural-courses-kenya', label: 'Agricultural Courses in Kenya', description: 'Explore General Agriculture & Coffee Agronomy.' },
      { route: '/admissions', label: 'Apply for TVET Intake', description: 'Submit your KCSE grade & preferred course online.' },
    ],
  },
};
