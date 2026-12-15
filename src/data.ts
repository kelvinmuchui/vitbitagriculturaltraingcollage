import { Course, Facility, Testimonial, EnrollmentStep } from './types';
import { COURSE_CATALOG_DATA, OFFICIAL_FAQS } from './catalogData';

// Course and facility image assets
import courseBaristaSkills from './assets/images/course_barista_skills_1784976448236.jpg';
import courseAgripreneurship from './assets/images/course_agripreneurship_1784976463709.jpg';
import courseAgronomy from './assets/images/course_agronomy_1784976477732.jpg';
import cuppingLabSetup from './assets/images/cupping_lab_setup_1784706432096.jpg';
import coffeeRoastingMachine from './assets/images/coffee_roasting_machine_1784706415458.jpg';
import courseMixology from './assets/images/course_mixology_1784976493584.jpg';
import courseCoopCert from './assets/images/course_coop_cert_1784976507855.jpg';
import courseCoopDiploma from './assets/images/course_coop_diploma_1784976521899.jpg';
import coffeeCherriesDrying from './assets/images/coffee_cherries_drying_1783338132429.jpg';
import sortingBeans from './assets/images/sorting_beans_1783338143134.jpg';
import facilitySoilAnalytics from './assets/images/facility_soil_analytics_1784976581491.jpg';
import courseGeneralAgric from './assets/images/course_general_agric_1791444493905.jpg';
import courseGeneralAgricLevel6 from './assets/images/general_agriculture_level_6_students.jpeg';
import courseWaiterService from './assets/images/course_waiter_service_1791444518473.jpg';
import imageTableSettingLuxury from './assets/images/african_table_setting_service_1792576339961.jpg';
import imageFoodProductionKitchen from './assets/images/african_fb_level5_student_1792576309190.jpg';
import imageFoodManagementHotel from './assets/images/african_fb_level6_student_1792576323998.jpg';
import imageAiCoffeeIndustry from './assets/images/african_coffee_ai_student_1792576357049.jpg';

import facilityEspressoLab from './assets/images/facility_espresso_lab_1784976539403.jpg';
import facilityRoasteryQc from './assets/images/facility_roastery_qc_1784976554142.jpg';
import facilityCoffeeNursery from './assets/images/facility_coffee_nursery_1784976568320.jpg';

import testimonialMercy from './assets/images/testimonial_mercy_1784976594167.jpg';
import testimonialSamuel from './assets/images/testimonial_samuel_1784976608625.jpg';
import testimonialDavid from './assets/images/testimonial_david_1784976621584.jpg';

export const LOGO_URL = "";

const COURSE_IMAGE_MAP: Record<string, string> = {
  'barista-skills': courseBaristaSkills,
  'coffee-agronomy': courseAgronomy,
  'coffee-cupping-technology': cuppingLabSetup,
  'coffee-roasting': coffeeRoastingMachine,
  'ai-coffee-industry': imageAiCoffeeIndustry,
  'general-agriculture-level-5': courseGeneralAgric,
  'general-agriculture-level-6': courseGeneralAgricLevel6,
  'agripreneurship-level-3': coffeeCherriesDrying,
  'agripreneurship-level-4': sortingBeans,
  'agripreneurship-level-5': courseAgripreneurship,
  'agripreneurship-level-6': facilityCoffeeNursery,
  'cooperative-management-diploma': courseCoopDiploma,
  'cooperative-management-cert': courseCoopCert,
  'food-beverage-production-level-5': imageFoodProductionKitchen,
  'food-beverage-management-level-6': imageFoodManagementHotel,
  'mixology': courseMixology,
  'food-beverage-management-level-2': courseWaiterService,
  'food-beverage-management-level-4': imageTableSettingLuxury,
};

export const COURSES: Course[] = COURSE_CATALOG_DATA.map((course) => ({
  ...course,
  image: COURSE_IMAGE_MAP[course.id] || courseBaristaSkills,
}));

export const FACILITIES: Facility[] = [
  {
    id: "sensory-lab",
    title: "Sensory & Cupping Lab",
    description: "Our sensory theater is built to rigorous Specialty Coffee Association (SCA) environmental, lighting, and water standards. Here, students learn to identify flavor profiles, score coffees, and conduct professional cupping trials.",
    image: facilityEspressoLab,
    features: [
      "SCA Standard Cupping tables with individual task lighting",
      "Sartorius precision micro-scales & digital refractometers",
      "Controlled zero-vibration sensory panel booths",
      "Carbon-active multi-stage water filtration manifold"
    ]
  },
  {
    id: "roastery-stations",
    title: "Production Roastery Stations",
    description: "Work with commercial drum and sample roasters integrated with Cropster and Artisan logging suites, offering a real-world space to master thermodynamics and recipe logging.",
    image: facilityRoasteryQc,
    features: [
      "Commercial Probat and Giesen sample & production roasters",
      "Artisan & Cropster automated profile logging integration",
      "Sinar digital green bean density & moisture testers",
      "Industrial thermal oxidizers and chaff extraction"
    ]
  },
  {
    id: "agri-commons",
    title: "Agri-Tech Botanical Commons",
    description: "Our practical coffee nursery and agronomy commons function as a living lab. Students study coffee breeding, soil health, organic compost production, climate-smart cropping, and wet/dry cherry washing workflows.",
    image: facilityCoffeeNursery,
    features: [
      "Nursery housing major Coffea Arabica cultivars (SL28, SL34, Ruiru 11, Batian)",
      "Soil analysis kits and micro-element mapping stations",
      "Eco-pulping wet processing and parabolic solar drying models",
      "Drip irrigation demonstrations and compost fermentation bays"
    ]
  },
  {
    id: "barista-stage",
    title: "Barista Performance Stage",
    description: "A practical simulation of an active specialty cafe and competition bar. Equipped with multi-boiler espresso machines (La Marzocco, Slayer) and electronic gravimetric grinders.",
    image: facilitySoilAnalytics,
    features: [
      "La Marzocco Linea PB AV and Slayer Steam EP espresso systems",
      "Mahlkönig EK43, Mazzer, and Mythos gravimetric grinders",
      "Ergonomic bar layouts for speed and workflow consistency",
      "Manual brew bar featuring V60, Kalita Wave, and Chemex stations"
    ]
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Clara Chebet",
    role: "Estate Manager, Mount Elgon Cooperative",
    quote: "The Agribusiness program at VIBIT gave our estate practical post-harvest and quality-control workflows. Mastering specialty processing and grading helped us position our lots for stronger buyer pricing.",
    image: testimonialMercy,
    year: "Class of 2023"
  },
  {
    id: "t2",
    name: "Samuel Mwangi",
    role: "Head Barista & Roaster, Zenith Roasters",
    quote: "VIBIT bridges classroom theory and commercial coffee equipment. Spending daily hours dialing espresso and profiling on commercial drum roasters prepared me directly for roastery and café work.",
    image: testimonialSamuel,
    year: "Class of 2022"
  },
  {
    id: "t3",
    name: "Evelyn Korir",
    role: "Founder, Bloom Agrisolution Ltd.",
    quote: "Testing soil nutrition approaches and cooperative enterprise models inside VIBIT's practical commons gave me the confidence and mentorship to launch my own agricultural consultancy.",
    image: testimonialDavid,
    year: "Class of 2024"
  }
];

export const ENROLLMENT_STEPS: EnrollmentStep[] = [
  {
    number: "01",
    id: "step-1",
    title: "Submit Online Application",
    description: "Choose your program and submit your contact details, academic records, and course preference online or via WhatsApp.",
    details: "Applications are reviewed promptly by the Westlands registrar desk."
  },
  {
    number: "02",
    id: "step-2",
    title: "Academic & Document Review",
    description: "The admissions board reviews qualifications to ensure TVET CDACC compliance or course prerequisites.",
    details: "Diplomas require KCSE C- or Level 5, while short courses offer open entry."
  },
  {
    number: "03",
    id: "step-3",
    title: "Orientation & Guidance",
    description: "Connect with our instructors on campus or virtually to confirm timetable shifts, kits, and practical goals.",
    details: "We help align your study schedule with full-time or modular tracks."
  },
  {
    number: "04",
    id: "step-4",
    title: "Admission Letter & Induction",
    description: "Receive your formal Admission Letter and fee installment schedule, then complete registration via M-Pesa or I&M Bank.",
    details: "Campus induction and practical lab orientation begin on reporting week."
  }
];

export { OFFICIAL_FAQS };
