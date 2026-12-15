import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, Award, MapPin, ArrowRight, ShieldCheck, Heart, Sprout, TrendingUp, Flame, ExternalLink, Building2, BookOpen } from 'lucide-react';
import { FACILITIES } from '../data';
import { INSTITUTION_INFO } from '../catalogData';

// Import our real student and campus photos
import aboutHeroBanner from '../assets/images/about_hero_banner_1784976365779.jpg';
import coffeeCherriesDrying from '../assets/images/coffee_cherries_drying_1783338132429.jpg';
import FAQSection from './FAQSection';
import PartnershipsSection from './PartnershipsSection';
import Breadcrumbs from './Breadcrumbs';

interface AboutViewProps {
  setView: (view: string) => void;
}

export default function AboutView({ setView }: AboutViewProps) {
  const [activeFacilityIdx, setActiveFacilityIdx] = useState(0);

  const activeFacility = FACILITIES[activeFacilityIdx];

  const standards = [
    {
      title: "SCA Standards Aligned",
      description: "Our roasting and sensory modules follow Specialty Coffee Association protocols, preparing trainees for commercial sensory evaluation and quality grading workflows.",
      icon: Award
    },
    {
      title: "Registered with TVETA Kenya",
      description: `VIBIT Agricultural Training College is registered with the Technical and Vocational Education and Training Authority (Reg: ${INSTITUTION_INFO.tvetaRegistrationNumber}) for TVET competency-based training.`,
      icon: ShieldCheck
    },
    {
      title: "Sustainable Agriculture Practice",
      description: "Our agricultural and coffee agronomy curriculum emphasizes soil health, water conservation, integrated pest management, and climate-smart farming methodologies.",
      icon: Heart
    }
  ];

  return (
    <div className="space-y-24 pb-20" id="about-view">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#2E221C] via-[#3A2C24] to-[#2E221C] text-white py-14 sm:py-22 border-b border-[#C28A4E]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-8">
          <Breadcrumbs items={[{ label: 'About VIBIT' }]} onNavigate={setView} variant="dark" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Text Left */}
            <motion.div 
              className="lg:col-span-7 space-y-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 bg-[#C28A4E]/20 text-[#C28A4E] border border-[#C28A4E]/30 text-xs font-bold uppercase tracking-wider">
                <Award className="h-4 w-4 text-[#C28A4E]" />
                <span>About VIBIT · TVETA Reg: {INSTITUTION_INFO.tvetaRegistrationNumber}</span>
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#FAF6F0] leading-tight">
                Shaping the Next Generation of Specialty Coffee &amp; Agribusiness Leaders
              </h1>

              <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
                Located at Leomar Court, 45 Westlands Road in Nairobi, VIBIT Agricultural Training College (operated under {INSTITUTION_INFO.legalName}) bridges agricultural production, value-addition processing, hospitality service, and specialty coffee markets through practical, competency-based training.
              </p>

              {/* Quick Key Facts */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                <div>
                  <div className="font-serif text-2xl sm:text-3xl font-extrabold text-[#C28A4E]">18</div>
                  <div className="text-[11px] text-gray-300 uppercase tracking-wider mt-0.5">Active Programmes</div>
                </div>
                <div>
                  <div className="font-serif text-2xl sm:text-3xl font-extrabold text-[#C28A4E]">4 Labs</div>
                  <div className="text-[11px] text-gray-300 uppercase tracking-wider mt-0.5">Practical Facilities</div>
                </div>
                <div>
                  <div className="font-serif text-2xl sm:text-3xl font-extrabold text-[#C28A4E]">TVET</div>
                  <div className="text-[11px] text-gray-300 uppercase tracking-wider mt-0.5">Registered College</div>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                <a
                  href="/courses"
                  onClick={(e) => {
                    e.preventDefault();
                    setView('courses');
                  }}
                  className="bg-[#C28A4E] hover:bg-[#A9743B] text-white px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center space-x-2"
                >
                  <span>Explore Academic Programs</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="/coffee-school-nairobi"
                  onClick={(e) => {
                    e.preventDefault();
                    setView('coffee-school-nairobi');
                  }}
                  className="bg-white/10 hover:bg-white/20 text-[#FAF6F0] px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border border-white/15 cursor-pointer"
                >
                  <span>Coffee School Nairobi</span>
                </a>
              </div>
            </motion.div>

            {/* Visual Right */}
            <motion.div 
              className="lg:col-span-5 relative"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 aspect-[4/3] group">
                <img 
                  src={aboutHeroBanner} 
                  alt="VIBIT Agricultural Training College Campus & Students" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2E221C]/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 bg-[#2E221C]/90 backdrop-blur-md p-4 rounded-2xl border border-white/15 text-white">
                  <div className="flex items-center space-x-2 text-[#C28A4E] text-xs font-bold uppercase tracking-wider">
                    <MapPin className="h-3.5 w-3.5" />
                    <span>Westlands Campus, Nairobi</span>
                  </div>
                  <p className="text-xs text-gray-300 mt-1">
                    45 Westlands Road, Leomar Court, Nairobi, Kenya
                  </p>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 2. VISION, MISSION & STANDARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Mission Left */}
          <motion.div 
            className="lg:col-span-5 space-y-6"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#C28A4E]">
              Institutional Background, Vision &amp; Mission
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#2E221C]">
              Empowering Communities Through Practical Agribusiness Mastery
            </h2>
            <div className="w-12 h-1 bg-[#C28A4E] rounded"></div>
            <div className="space-y-4 text-sm text-[#2E221C]/80 leading-relaxed">
              <p>
                <strong>Our Vision:</strong> An agricultural and hospitality economy in Kenya and East Africa where producers and youth capture full value across crop production, quality control, roasting, brewing, cooperative finance, and enterprise export.
              </p>
              <p>
                <strong>Our Mission:</strong> To deliver competency-based vocational education across agriculture, agribusiness, specialty coffee technology, and hospitality service—integrating commercial laboratory practice with applied cooperative and community linkages.
              </p>
            </div>
            <div className="bg-[#2E221C]/5 p-6 rounded-2xl border border-[#C28A4E]/30 space-y-2">
              <div className="font-serif text-base font-bold text-[#2E221C]">The &ldquo;Seed-to-Cup&rdquo; Philosophy</div>
              <p className="text-xs text-[#2E221C]/75 leading-relaxed">
                By integrating horticultural agronomy, cooperative accounting, roasting, cupping, and barista hospitality standards under one college in Westlands, students acquire practical skills spanning production, processing, and hospitality delivery.
              </p>
            </div>
          </motion.div>

          {/* Standards Right */}
          <motion.div 
            className="lg:col-span-7 space-y-8"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#2E221C] border-b border-[#2E221C]/10 pb-4">
              Our Academic Benchmarks
            </h3>

            <div className="space-y-8">
              {standards.map((std, idx) => {
                const Icon = std.icon;
                return (
                  <motion.div 
                    key={idx} 
                    className="flex items-start space-x-4" 
                    id={`standard-card-${idx}`}
                    whileHover={{ x: 6 }}
                    transition={{ type: "spring", stiffness: 250, damping: 15 }}
                  >
                    <div className="bg-[#C28A4E]/10 p-3.5 rounded-xl text-[#C28A4E] shrink-0">
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-base text-[#2E221C]">{std.title}</h4>
                      <p className="text-xs text-[#2E221C]/75 leading-relaxed">{std.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. INTERACTIVE FACILITIES SHOWCASE */}
      <section className="bg-[#FAF6F0]/50 py-24 border-y border-[#2E221C]/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <motion.div 
            className="text-center space-y-4 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#C28A4E]">Active Learning Centers</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2E221C]">
              Explore Our State-of-the-Art Laboratories
            </h2>
            <p className="text-sm text-[#2E221C]/70">
              Students spend 80% of their lecture hours inside active testing environments. Click a lab below to inspect our real equipment sets.
            </p>
          </motion.div>

          {/* Tab Switcher Buttons */}
          <motion.div 
            className="flex flex-wrap items-center justify-center gap-2 border-b border-[#2E221C]/10 pb-4"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {FACILITIES.map((facility, idx) => (
              <button
                key={facility.id}
                id={`facility-tab-${facility.id}`}
                onClick={() => setActiveFacilityIdx(idx)}
                className={`px-5 py-3 rounded-xl text-xs font-bold tracking-wide uppercase transition-all duration-200 cursor-pointer ${
                  activeFacilityIdx === idx
                    ? 'bg-[#2E221C] text-[#FAF6F0] shadow-md'
                    : 'text-[#2E221C]/80 hover:bg-[#2E221C]/5'
                }`}
              >
                {facility.title}
              </button>
            ))}
          </motion.div>

          {/* Active Facility Display Box with smooth switch slider */}
          <motion.div 
            className="bg-white border border-[#2E221C]/5 rounded-3xl p-6 sm:p-8 lg:p-10 shadow-lg min-h-0 flex flex-col justify-center overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <AnimatePresence mode="wait">
              <motion.div 
                key={activeFacilityIdx}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center w-full"
              >
                {/* Visual Left */}
                <div className="lg:col-span-5 relative w-full max-w-md mx-auto aspect-video rounded-2xl overflow-hidden shadow-md border border-[#2E221C]/10 max-h-[260px] sm:max-h-[300px] shrink-0">
                  <img 
                    src={activeFacility.image} 
                    alt={activeFacility.title} 
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-3 left-3 bg-[#2E221C]/90 text-[#FAF6F0] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full backdrop-blur-sm border border-white/15">
                    Active Training Space
                  </div>
                </div>

                {/* Content Right */}
                <div className="lg:col-span-7 space-y-5 w-full">
                  <h3 className="font-serif text-2xl font-bold text-[#2E221C]">{activeFacility.title}</h3>
                  <p className="text-sm text-[#2E221C]/75 leading-relaxed">
                    {activeFacility.description}
                  </p>

                  <div className="space-y-3.5">
                    <div className="text-xs font-bold text-[#C28A4E] uppercase tracking-widest border-b border-[#2E221C]/5 pb-2">
                      Featured Hardware & Setup:
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeFacility.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start space-x-2.5 text-xs text-[#2E221C]/80">
                          <CheckCircle2 className="h-4 w-4 text-[#C28A4E] shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 flex flex-wrap gap-4">
                    <button
                      id="facility-courses-btn"
                      onClick={() => setView('courses')}
                      className="bg-[#2E221C] hover:bg-[#110E0C] text-[#FAF6F0] font-bold text-xs px-5 py-3 rounded-xl transition-all shadow-sm cursor-pointer"
                    >
                      View Related Courses
                    </button>
                    <button
                      id="facility-contact-btn"
                      onClick={() => setView('contact')}
                      className="bg-[#FAF6F0] hover:bg-[#2E221C]/5 text-[#2E221C] font-semibold text-xs px-5 py-3 rounded-xl border border-[#2E221C]/15 transition-all cursor-pointer"
                    >
                      Request Lab Tour
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

        </div>
      </section>

      {/* 4. SUSTAINABILITY & INNOVATION (COOPERATIVE LINKAGES) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          
          {/* Image Block Left */}
          <motion.div 
            className="relative"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <div className="absolute -inset-4 bg-green-800/10 rounded-3xl rotate-1"></div>
            <div className="relative rounded-2xl overflow-hidden shadow-lg aspect-video max-h-[360px] border border-[#2E221C]/10">
              <img 
                src={coffeeCherriesDrying}
                alt="Students sorting coffee beans outdoors"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <motion.div 
              className="absolute -top-4 -right-4 bg-emerald-800 text-white p-4 rounded-xl shadow-lg flex items-center space-x-3.5 max-w-[250px]"
              whileHover={{ scale: 1.05 }}
            >
              <span className="font-bold text-lg">Seed-to-Cup</span>
              <span className="text-[10px] leading-tight uppercase font-semibold text-emerald-100">Regenerative Farm Practices</span>
            </motion.div>
          </motion.div>

          {/* Content Block Right */}
          <motion.div 
            className="space-y-6"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#C28A4E]">Regenerative Innovation</div>
            <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-[#2E221C] leading-tight">
              Cooperative &amp; Field Value-Chain Training
            </h2>
            <div className="w-12 h-1 bg-[#C28A4E] rounded"></div>
            <p className="text-sm text-[#2E221C]/80 leading-relaxed">
              Our field training connects Westlands laboratory instruction with Kenyan coffee estates, wet mills, dry mills, and cooperative societies. Students practice organic composting, parabolic solar drying protocols, and cooperative record governance alongside field excursions.
            </p>
            <ul className="space-y-3">
              {[
                "Soil fertility diagnostics and organic micro-element management",
                "Water-saving eco-pulping and parchment drying bed quality monitoring",
                "Cooperative Direct Settlement System (DSS) and auction traceability awareness",
                "Cultivar genetics study across SL28, SL34, Ruiru 11, and Batian"
              ].map((item, idx) => (
                <li key={idx} className="flex items-start space-x-3 text-xs text-[#2E221C]/80">
                  <CheckCircle2 className="h-4.5 w-4.5 text-[#C28A4E] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

        </div>
      </section>

      {/* 4.2 VERIFIED TVETA REGISTRATION, QUALIFICATION TIERS & GOVERNANCE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12" id="tveta-verification">
        <div className="bg-white border border-[#2E221C]/12 rounded-3xl p-6 sm:p-10 shadow-xs space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-[#2E221C]/10 pb-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#C28A4E]">
                Regulatory Record &amp; Academic Classification
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2E221C]">
                Verified TVETA Registration &amp; Programme Distinction
              </h2>
              <p className="text-sm text-[#2E221C]/75 leading-relaxed">
                For complete transparency to prospective learners, sponsors, and employers, VIBIT distinguishes nationally examined TVET CDACC qualifications from institutional professional short courses.
              </p>
            </div>
            <div className="bg-[#FAF6F0] border border-[#2E221C]/15 rounded-2xl p-5 space-y-2 shrink-0">
              <div className="text-[11px] uppercase tracking-wider font-bold text-[#8E7C74]">
                Official TVETA Registration Number
              </div>
              <div className="font-mono text-base font-bold text-[#2E221C]">
                {INSTITUTION_INFO.tvetaRegistrationNumber}
              </div>
              <div className="text-xs text-[#2E221C]/70">
                Legal Entity: {INSTITUTION_INFO.legalName}
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={INSTITUTION_INFO.tvetaPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C28A4E] hover:underline"
                >
                  <span>TVETA Kenya Official Portal</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={INSTITUTION_INFO.tvetaMisPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#2E221C] hover:underline"
                >
                  <span>TVETA MIS Registry</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#FAF6F0] border border-[#2E221C]/10 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2E221C]">
                <ShieldCheck className="h-5 w-5 text-[#C28A4E] shrink-0" />
                <span>TVETA / CDACC Qualifications (Levels 3–6)</span>
              </div>
              <p className="text-xs text-[#2E221C]/75 leading-relaxed">
                Structured around Kenya&rsquo;s Competency-Based Education and Training (CBET) curriculum with formal KCSE entry grades and TVET CDACC national examination booking for examinable levels:
              </p>
              <ul className="space-y-1.5 text-xs text-[#2E221C]/85">
                <li>• General Agriculture (Level 5 Certificate &amp; Level 6 Diploma)</li>
                <li>• Agripreneurship (Levels 3, 4, 5 &amp; 6)</li>
                <li>• Co-operative Management (Level 5 Certificate &amp; Level 6 Diploma)</li>
                <li>• Food &amp; Beverage Management (Level 5) &amp; Operations (Level 6)</li>
                <li>• Food &amp; Beverage Service Waiter (Levels 3 &amp; 4)</li>
                <li>• TVET Approved Level 3 Tracks: Barista Skills, Coffee Agronomy, Cupping &amp; Technology, Mixology</li>
              </ul>
            </div>

            <div className="bg-[#FAF6F0] border border-[#2E221C]/10 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2E221C]">
                <BookOpen className="h-5 w-5 text-[#C28A4E] shrink-0" />
                <span>Institutional &amp; Professional Short Courses</span>
              </div>
              <p className="text-xs text-[#2E221C]/75 leading-relaxed">
                Focused vocational and industry-aligned skill programmes awarded directly by VIBIT Agricultural Training College for coffee roastery operators, entrepreneurs, and working professionals:
              </p>
              <ul className="space-y-1.5 text-xs text-[#2E221C]/85">
                <li>• Coffee Roasting (8 Weeks — Drum Thermodynamics &amp; Cropster/Artisan Profiling)</li>
                <li>• Certificate in AI in Coffee Industry (12 Weeks — Optical Sorting, IoT Telemetry &amp; Analytics)</li>
              </ul>
              <div className="pt-2">
                <a
                  href="/tvet-courses-nairobi"
                  onClick={(e) => {
                    e.preventDefault();
                    setView('tvet-courses-nairobi');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C28A4E] hover:underline"
                >
                  <span>Compare All TVET &amp; Short Course Tracks</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Academic Leadership & 4 Departments */}
        <div className="space-y-6">
          <div className="space-y-2 max-w-3xl">
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#C28A4E]">
              Institutional Governance &amp; Academic Departments
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2E221C]">
              Leadership Offices &amp; Four Academic Departments
            </h2>
            <p className="text-sm text-[#2E221C]/75">
              Academic instruction at VIBIT is coordinated through the Principal &amp; Registrar&rsquo;s Office, the TVET CDACC Examination Office, and four specialized department leads.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {INSTITUTION_INFO.departments.map((dept) => (
              <a
                key={dept.id}
                href={dept.route}
                onClick={(e) => {
                  e.preventDefault();
                  setView(dept.route.replace(/^\/+/, ''));
                }}
                className="bg-white border border-[#2E221C]/12 hover:border-[#C28A4E] rounded-2xl p-6 flex flex-col justify-between gap-4 transition-colors group"
              >
                <div className="space-y-2">
                  <Building2 className="h-5 w-5 text-[#C28A4E]" />
                  <h3 className="font-serif text-base font-bold text-[#2E221C] group-hover:text-[#C28A4E] transition-colors">
                    {dept.name}
                  </h3>
                  <p className="text-xs text-[#2E221C]/75 leading-relaxed">
                    {dept.focus}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C28A4E]">
                  <span>View Department Programmes</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 4.5 STRATEGIC PARTNERSHIPS */}
      <PartnershipsSection setView={setView} variant="about" />

      {/* 5. PROFESSIONAL CAREER PATHS */}
      <section className="bg-gradient-to-b from-white to-[#FAF6F0]/40 py-20 border-t border-[#2E221C]/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <motion.div 
            className="text-center space-y-3 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#C28A4E]">Professional Horizons</div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#2E221C]">
              Your Future in Specialty Coffee & Agribusiness
            </h2>
            <div className="w-12 h-1 bg-[#C28A4E] mx-auto rounded"></div>
            <p className="text-sm text-[#2E221C]/75 leading-relaxed">
              Graduating from VIBIT prepares you for high-impact roles across the global coffee supply chain and modern commercial agricultural networks. Explore some of the premium paths available:
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Head Coffee Roaster",
                role: "Direct commercial batch roasters, optimize heat dynamics, log profile roast curves, and evaluate batch uniformity.",
                competencies: ["Roast Curve Logging", "Sample Roasting", "Roaster Safety"],
                potential: "Private roasteries, specialty coffee labels, coffee export firms.",
                icon: Flame,
                color: "bg-[#FDF3F3] border-red-100 text-red-700 hover:border-red-300"
              },
              {
                title: "Sensory & QC Specialist",
                role: "Conduct standard cupping sessions, grade green coffee defects, score microlots using SCA sheets, and manage procurement quality.",
                competencies: ["Triangulation Testing", "Defect Identification", "SCA Sheet Grading"],
                potential: "Quality assurance labs, regulatory authorities, importing agencies.",
                icon: Award,
                color: "bg-[#FBF6ED] border-[#C28A4E]/10 text-[#C28A4E] hover:border-[#C28A4E]/30"
              },
              {
                title: "Farm & Cooperative Manager",
                role: "Direct sustainable shade-grown coffee blocks, manage cooperative nurseries, and consult on smart agricultural practices.",
                competencies: ["Canopy Management", "Organic Micro-fertilizers", "Eco-pulping Processing"],
                potential: "Agricultural cooperatives, boutique farms, regional extension offices.",
                icon: Sprout,
                color: "bg-[#F3F9F5] border-emerald-100 text-emerald-700 hover:border-emerald-300"
              },
              {
                title: "Agribusiness Entrepreneur",
                role: "Establish direct-trade channels, manage export logistics, launch premium brands, and navigate digital traceability systems.",
                competencies: ["Direct-Trade Hedging", "Supply Chain Logistics", "Agricultural Brand Strategy"],
                potential: "Specialty coffee exporters, farm-gate tech ventures, private consultancies.",
                icon: TrendingUp,
                color: "bg-[#F4F7FB] border-blue-100 text-blue-700 hover:border-blue-300"
              }
            ].map((path, idx) => (
              <motion.div
                key={idx}
                className="bg-white border border-[#2E221C]/10 rounded-2xl p-6 shadow-xs flex flex-col justify-between hover:shadow-md transition-all duration-300 relative group overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <div className="space-y-4">
                  {/* Icon Block */}
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center border transition-colors ${path.color}`}>
                    <path.icon className="h-6 w-6" />
                  </div>

                  {/* Title & Role */}
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-lg font-bold text-[#2E221C] group-hover:text-[#C28A4E] transition-colors">{path.title}</h3>
                    <p className="text-xs text-[#2E221C]/70 leading-relaxed">{path.role}</p>
                  </div>

                  {/* Competencies */}
                  <div className="space-y-1.5 pt-2">
                    <span className="text-[10px] font-mono font-bold text-[#8E7C74] tracking-widest uppercase block">Core Competencies:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {path.competencies.map((comp, cIdx) => (
                        <span key={cIdx} className="text-[10px] bg-[#FAF6F0] text-[#2E221C]/80 px-2 py-0.5 rounded-md border border-[#2E221C]/5 font-medium">
                          {comp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Target Industry Potential */}
                <div className="pt-4 mt-4 border-t border-[#2E221C]/5 space-y-1">
                  <span className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-wider block">Primary Sectors:</span>
                  <p className="text-[11px] text-gray-600 font-medium leading-tight">{path.potential}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INSTITUTION Q&A */}
      <FAQSection setView={setView} />

      {/* 7. FINAL CTA TEAM LINK */}
      <section className="bg-[#FAF6F0] max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <motion.div 
          className="bg-[#2E221C] text-white rounded-3xl p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 border border-[#C28A4E]/20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="space-y-2 max-w-xl">
            <h3 className="font-serif text-2xl font-bold text-white">Join Our Next Campus Open Day</h3>
            <p className="text-xs text-gray-300">
              Speak directly with our cooperative agronomists, roasting masters, and admissions board. Taste micro-lots roasted on site in our cup-testing theater.
            </p>
          </div>
          <motion.button
            id="about-cta-apply"
            onClick={() => setView('admissions')}
            className="w-full md:w-auto shrink-0 bg-[#C28A4E] hover:bg-[#A4713C] text-white font-bold px-8 py-4 rounded-xl text-sm tracking-wide shadow-md transition-all cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
            Schedule Campus Visit
          </motion.button>
        </motion.div>
      </section>

    </div>
  );
}
