import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  HelpCircle,
  MapPin,
  PhoneCall,
} from 'lucide-react';
import { GEO_LANDING_PAGES, type GeoLandingPage } from '../geoLandingData';
import { INSTITUTION_INFO } from '../catalogData';
import type { Course } from '../types';
import { formatCourseTotalFee } from '../utils/courseFees';
import Breadcrumbs from './Breadcrumbs';

import imgBarista from '../assets/images/course_barista_skills_1784976448236.jpg';
import imgCoffeeTech from '../assets/images/cupping_lab_setup_1784706432096.jpg';
import imgRoasting from '../assets/images/coffee_roasting_machine_1784706415458.jpg';
import imgAgriculture from '../assets/images/general_agriculture_level_6_students.jpeg';
import imgAgribusiness from '../assets/images/course_agripreneurship_1784976463709.jpg';
import imgHospitality from '../assets/images/african_table_setting_service_1792576339961.jpg';
import imgTvet from '../assets/images/course_coop_diploma_1784976521899.jpg';

const HERO_IMAGE_MAP: Record<GeoLandingPage['heroImageKey'], string> = {
  barista: imgBarista,
  'coffee-tech': imgCoffeeTech,
  'roasting-cupping': imgRoasting,
  agriculture: imgAgriculture,
  agribusiness: imgAgribusiness,
  hospitality: imgHospitality,
  tvet: imgTvet,
};

interface GeoLandingViewProps {
  pageId: string;
  setView: (view: string) => void;
  setSelectedCourseId?: (id: string) => void;
  courses: Course[];
}

export default function GeoLandingView({
  pageId,
  setView,
  setSelectedCourseId,
  courses,
}: GeoLandingViewProps) {
  const page = GEO_LANDING_PAGES[pageId] || GEO_LANDING_PAGES['barista-training-nairobi'];
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const featuredCourses = page.courseIds
    .map((id) => courses.find((c) => c.id === id))
    .filter((c): c is Course => Boolean(c));

  const heroImage = HERO_IMAGE_MAP[page.heroImageKey] || imgBarista;

  const handleRoute = (route: string) => {
    setView(route.replace(/^\/+/, ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyCourse = (courseId: string) => {
    if (setSelectedCourseId) setSelectedCourseId(courseId);
    setView('admissions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectCourse = (courseId: string) => {
    if (setSelectedCourseId) setSelectedCourseId(courseId);
    setView('courses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const classificationLabel = (classification?: Course['tvetClassification']) => {
    if (classification === 'tvet-cdacc') return 'TVET CDACC National Qualification';
    if (classification === 'tvet-approved') return 'TVET Approved Certificate Track';
    return 'Institutional & Professional Short Course';
  };

  return (
    <div className="bg-[#FAF6F0] min-h-screen">
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="relative bg-[#110E0C] text-[#FAF6F0] py-14 sm:py-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <Breadcrumbs
            items={[{ label: page.breadcrumbName }]}
            onNavigate={(v) => setView(v)}
            variant="dark"
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-block border border-[#C28A4E]/40 bg-[#C28A4E]/15 px-3 py-1.5 text-[11px] uppercase tracking-widest font-bold text-[#FAF6F0]">
                {page.kicker}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#FAF6F0] leading-[1.15]">
                {page.h1}
              </h1>

              <p className="text-base sm:text-lg text-[#FAF6F0]/85 leading-relaxed max-w-2xl">
                {page.heroSummary}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="/admissions"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRoute('/admissions');
                  }}
                  className="bg-[#C28A4E] hover:bg-[#A4713C] text-white px-6 py-3.5 rounded-xl font-bold text-sm flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <GraduationCap className="h-4 w-4 shrink-0" />
                  <span>Apply Online</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </a>
                <a
                  href="/courses"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRoute('/courses');
                  }}
                  className="bg-white/10 hover:bg-white/15 border border-white/25 text-[#FAF6F0] px-6 py-3.5 rounded-xl font-bold text-sm flex items-center space-x-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>Explore All 18 Courses</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl aspect-4/3 bg-[#2E221C]">
                <img
                  src={heroImage}
                  alt={page.heroImageAlt}
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Quick Facts Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-white/15">
            {page.quickFacts.map((fact) => (
              <div
                key={fact.label}
                className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1"
              >
                <div className="text-[11px] uppercase tracking-wider text-[#FAF6F0]/65 font-bold">
                  {fact.label}
                </div>
                <div className="text-sm sm:text-base font-serif font-bold text-[#FAF6F0]">
                  {fact.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. PROGRAMME CARDS RELEVANT TO THIS PATHWAY */}
      <section className="py-14 sm:py-18 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-3xl space-y-3">
          <div className="text-xs uppercase tracking-widest font-bold text-[#C28A4E]">
            Published Programmes &amp; Fee Structure
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2E221C]">
            Featured Courses in {page.breadcrumbName}
          </h2>
          <p className="text-sm sm:text-base text-[#2E221C]/75">
            {page.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCourses.map((course) => (
            <article
              key={course.id}
              className="bg-white rounded-2xl border border-[#2E221C]/12 shadow-xs flex flex-col justify-between overflow-hidden"
            >
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <div className="inline-block border border-[#2E221C]/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#2E221C]/80">
                    {classificationLabel(course.tvetClassification)}
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[#2E221C]">
                    {course.title}
                  </h3>
                  <div className="flex flex-wrap gap-3 text-xs text-[#8E7C74] font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#C28A4E]" />
                      {course.duration}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-[#C28A4E]" />
                      {course.level}
                    </span>
                  </div>
                </div>

                <p className="text-sm text-[#2E221C]/80 leading-relaxed">
                  {course.description}
                </p>

                <div className="bg-[#FAF6F0] border border-[#2E221C]/10 rounded-xl p-3.5 space-y-1">
                  <div className="text-[11px] uppercase tracking-wider font-bold text-[#8E7C74]">
                    Published Total Fee
                  </div>
                  <div className="text-lg font-serif font-bold text-[#2E221C]">
                    {formatCourseTotalFee(course.fees)}
                  </div>
                  <div className="text-xs text-[#2E221C]/70">
                    {course.certification}
                  </div>
                </div>

                <ul className="space-y-1.5 text-xs text-[#2E221C]/80">
                  {course.syllabus.slice(0, 3).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#C28A4E] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="px-6 py-4 bg-[#FAF6F0]/70 border-t border-[#2E221C]/10 flex items-center justify-between gap-3">
                <a
                  href="/admissions"
                  onClick={(e) => {
                    e.preventDefault();
                    handleApplyCourse(course.id);
                  }}
                  className="bg-[#C28A4E] hover:bg-[#A4713C] text-white px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => handleInspectCourse(course.id)}
                  className="text-xs font-bold text-[#2E221C] hover:text-[#C28A4E] underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
                >
                  View Syllabus
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. AUTHORITATIVE CURRICULUM & ENTRY REQUIREMENTS */}
      <section className="py-14 bg-white border-y border-[#2E221C]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-10">
            {page.sections.map((section, idx) => (
              <div key={idx} className="space-y-4">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2E221C]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx} className="text-base text-[#2E221C]/80 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-2">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm sm:text-base text-[#2E221C]/85"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[#C28A4E] shrink-0 mt-1" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#FAF6F0] border border-[#2E221C]/15 rounded-2xl p-6 space-y-4">
              <h3 className="font-serif text-lg font-bold text-[#2E221C]">
                Entry Criteria &amp; Fee Transparency
              </h3>
              <ul className="space-y-3 text-sm text-[#2E221C]/80">
                {page.entryAndFeesSummary.map((line, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#C28A4E] shrink-0 mt-0.5" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-[#2E221C]/10 text-xs text-[#2E221C]/75 space-y-1.5">
                <p className="font-bold text-[#2E221C]">Official Payment Channels:</p>
                <p>M-Pesa Paybill: {INSTITUTION_INFO.paymentChannels.mpesaPaybill} · Acc: {INSTITUTION_INFO.paymentChannels.mpesaAccount}</p>
                <p>{INSTITUTION_INFO.paymentChannels.bankName} · Acc: {INSTITUTION_INFO.paymentChannels.bankAccountNumber}</p>
              </div>
            </div>

            <div className="bg-[#2E221C] text-[#FAF6F0] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-[#C28A4E]">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>Westlands Campus Desk</span>
              </div>
              <p className="text-sm text-[#FAF6F0]/85 leading-relaxed">
                {INSTITUTION_INFO.fullAddress} ({INSTITUTION_INFO.poBox}). TVETA Reg: {INSTITUTION_INFO.tvetaRegistrationNumber}.
              </p>
              <div className="space-y-1.5 text-sm font-semibold">
                <a
                  href={`tel:${INSTITUTION_INFO.phones[0].e164}`}
                  className="flex items-center gap-2 hover:text-[#C28A4E] transition-colors"
                >
                  <PhoneCall className="h-4 w-4 shrink-0" />
                  <span>{INSTITUTION_INFO.phones[0].display} / {INSTITUTION_INFO.phones[1].display}</span>
                </a>
              </div>
              <a
                href="/admissions"
                onClick={(e) => {
                  e.preventDefault();
                  handleRoute('/admissions');
                }}
                className="w-full bg-[#C28A4E] hover:bg-[#A4713C] text-white py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Start Application</span>
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </aside>
        </div>
      </section>

      {/* 4. PAGE-SPECIFIC AEO QUESTIONS & ANSWERS */}
      <section className="py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold text-[#C28A4E]">
            <HelpCircle className="h-4 w-4" />
            <span>Common Questions</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2E221C]">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {page.faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={faq.question}
                className="bg-white rounded-xl border border-[#2E221C]/12 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <h3 className="font-serif text-base sm:text-lg font-bold text-[#2E221C]">
                    {faq.question}
                  </h3>
                  <ChevronDown
                    className={`h-4 w-4 text-[#8E7C74] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-[#C28A4E]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-2 border-t border-[#2E221C]/5 text-sm sm:text-base text-[#2E221C]/80 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. RELATED INTERNAL PATHWAYS */}
      <section className="py-12 bg-[#FAF6F0] border-t border-[#2E221C]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#2E221C]">
            Explore Related VIBIT Pathways
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {page.relatedLinks.map((link) => (
              <a
                key={link.route}
                href={link.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleRoute(link.route);
                }}
                className="bg-white border border-[#2E221C]/12 hover:border-[#C28A4E] rounded-xl p-5 flex flex-col justify-between gap-3 transition-colors group"
              >
                <div className="space-y-1.5">
                  <div className="font-serif text-base font-bold text-[#2E221C] group-hover:text-[#C28A4E] transition-colors">
                    {link.label}
                  </div>
                  <p className="text-xs sm:text-sm text-[#2E221C]/70">
                    {link.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C28A4E]">
                  <span>Open Page</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
