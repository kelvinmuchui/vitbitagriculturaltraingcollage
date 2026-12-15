import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import AboutView from './components/AboutView';
import CoursesView from './components/CoursesView';
import AdmissionsView from './components/AdmissionsView';
import StudentLifeView from './components/StudentLifeView';
import ContactView from './components/ContactView';
import ResourcesView from './components/ResourcesView';
import AdminView from './components/AdminView';
import CoffeeSchoolNairobiView from './components/CoffeeSchoolNairobiView';
import GeoLandingView from './components/GeoLandingView';
import SEOHead from './components/SEOHead';
import { COURSES } from './data';
import { GEO_LANDING_KEYS } from './seoPages';
import { AGRICULTURAL_RESOURCES } from './resourcesData';
import { Course } from './types';
import { extractErrorMessage } from './utils/emailDelivery';

const OFFICIAL_FEE_COURSE_IDS = new Set([
  'barista-skills',
  'coffee-agronomy',
  'coffee-cupping-technology',
  'coffee-roasting',
  'ai-coffee-industry',
  'agripreneurship-level-3',
  'agripreneurship-level-4',
  'agripreneurship-level-5',
  'agripreneurship-level-6',
  'general-agriculture-level-5',
  'general-agriculture-level-6',
  'cooperative-management-diploma',
  'cooperative-management-cert',
  'food-beverage-production-level-5',
  'food-beverage-management-level-6',
  'mixology',
  'food-beverage-management-level-2',
  'food-beverage-management-level-4',
]);

const OFFICIAL_FEE_SCHEDULE_COURSE_IDS = new Set([
  'agripreneurship-level-3',
  'agripreneurship-level-4',
  'agripreneurship-level-5',
  'agripreneurship-level-6',
  'general-agriculture-level-5',
  'general-agriculture-level-6',
  'cooperative-management-cert',
  'cooperative-management-diploma',
  'food-beverage-production-level-5',
  'food-beverage-management-level-6',
  'food-beverage-management-level-4',
  'food-beverage-management-level-2',
]);

const OFFICIAL_IMAGE_COURSE_IDS = new Set([
  'agripreneurship-level-3',
  'agripreneurship-level-4',
  'agripreneurship-level-5',
  'agripreneurship-level-6',
  'food-beverage-management-level-2',
  'food-beverage-management-level-4',
]);

const OFFICIAL_DURATION_LABEL_COURSE_IDS = new Set([
  'general-agriculture-level-5',
  'agripreneurship-level-3',
]);

const COURSE_CATALOG_REFRESH_KEY = 'vibit_course_catalog_refresh';
const COURSE_CATALOG_REFRESH_VERSION = 'official-pdf-courses-v4';

const VALID_STANDARD_VIEWS = [
  'home',
  'about',
  'courses',
  'admissions',
  'student-life',
  'resources',
  'contact',
  'coffee-school-nairobi',
  'admin',
  ...Array.from(GEO_LANDING_KEYS),
];

interface ParsedLocation {
  view: string;
  resourceSlug: string | null;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  declare props: { children: React.ReactNode };
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: extractErrorMessage(error, 'An unexpected page error occurred. Please reload the page.'),
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('Application render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-[#2E221C]/15 p-8 text-center space-y-4 shadow-lg">
            <h1 className="font-serif text-2xl font-bold text-[#2E221C]">Something went wrong</h1>
            <p className="text-sm text-[#2E221C]/75">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 rounded-xl bg-[#2E221C] text-white text-xs font-bold hover:bg-[#110E0C] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function normalizeRouteToken(rawInput: string): ParsedLocation {
  const clean = rawInput.toLowerCase().trim().replace(/\/+$/, '').replace(/^\/+/, '');
  if (!clean || clean === 'index.html' || clean === 'home') {
    return { view: 'home', resourceSlug: null };
  }

  if (clean.startsWith('resources/')) {
    const slug = clean.slice('resources/'.length);
    const exists = AGRICULTURAL_RESOURCES.some((item) => item.slug === slug);
    return { view: 'resources', resourceSlug: exists ? slug : null };
  }

  if (
    clean === 'coffee-school-nairobi' ||
    clean === 'coffee-school' ||
    clean === 'coffee_school_nairobi' ||
    clean === 'coffee-school-in-nairobi'
  ) {
    return { view: 'coffee-school-nairobi', resourceSlug: null };
  }

  if (clean === 'admin') return { view: 'admin', resourceSlug: null };
  if (clean === 'news-blog' || clean === 'news' || clean === 'blog' || clean === 'resources') {
    return { view: 'resources', resourceSlug: null };
  }
  if (clean === 'courses') return { view: 'courses', resourceSlug: null };
  if (clean === 'about' || clean === 'about-us') return { view: 'about', resourceSlug: null };
  if (clean === 'admissions' || clean === 'admission' || clean === 'apply') {
    return { view: 'admissions', resourceSlug: null };
  }
  if (clean === 'student-life' || clean === 'studentlife') {
    return { view: 'student-life', resourceSlug: null };
  }
  if (clean === 'contact' || clean === 'contact-us') {
    return { view: 'contact', resourceSlug: null };
  }

  const matchedView = VALID_STANDARD_VIEWS.find(
    (v) => clean === v || clean === `${v}.html`
  );
  return { view: matchedView || 'home', resourceSlug: null };
}

function parseLocationFromBrowser(): ParsedLocation {
  try {
    const pathname = window.location.pathname.toLowerCase().trim();
    const hash = window.location.hash.toLowerCase().trim().replace(/^#\/?/, '');
    const search = new URLSearchParams(window.location.search);
    const viewParam = (search.get('view') || search.get('page') || search.get('p') || '').trim();

    if (viewParam) {
      return normalizeRouteToken(viewParam);
    }

    if (hash) {
      return normalizeRouteToken(hash);
    }

    return normalizeRouteToken(pathname);
  } catch (e) {
    console.error('Error parsing route:', e);
    return { view: 'home', resourceSlug: null };
  }
}

export default function App() {
  const [locationState, setLocationState] = useState<ParsedLocation>(() => parseLocationFromBrowser());
  const currentView = locationState.view;
  const resourceSlug = locationState.resourceSlug;

  const setView = (target: string) => {
    const parsed = normalizeRouteToken(target);
    setLocationState(parsed);

    try {
      const targetPath =
        parsed.view === 'home'
          ? '/'
          : parsed.view === 'resources' && parsed.resourceSlug
          ? `/resources/${parsed.resourceSlug}`
          : `/${parsed.view}`;

      if (window.location.pathname !== targetPath) {
        window.history.pushState(parsed, '', targetPath);
      }
    } catch {
      try {
        window.location.hash =
          parsed.view === 'home'
            ? ''
            : parsed.resourceSlug
            ? `resources/${parsed.resourceSlug}`
            : parsed.view;
      } catch {
        // Ignore restricted iframe history updates
      }
    }
  };

  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  const STORAGE_KEY = 'vibit_courses_v8';
  const [courses, setCourses] = useState<Course[]>(() => {
    try {
      localStorage.removeItem('vibit_courses');
      localStorage.removeItem('vibit_courses_v2');
      localStorage.removeItem('vibit_courses_v3');
      localStorage.removeItem('vibit_courses_v4');
      localStorage.removeItem('vibit_courses_v5');
      localStorage.removeItem('vibit_courses_v6');
      localStorage.removeItem('vibit_courses_v7');
    } catch {
      // Ignore storage errors
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      let parsed: Course[] | undefined;
      try {
        parsed = JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }

      if (Array.isArray(parsed) && parsed.length > 0) {
        if (localStorage.getItem(COURSE_CATALOG_REFRESH_KEY) === COURSE_CATALOG_REFRESH_VERSION) {
          return parsed;
        }

        const currentOfficialCourses = new Map(COURSES.map((course) => [course.id, course]));
        const refreshedCourses = parsed.map((course) => {
          const officialCourse = currentOfficialCourses.get(course.id);
          if (!officialCourse) return course;
          return {
            ...course,
            tvetClassification: officialCourse.tvetClassification,
            ...(OFFICIAL_FEE_COURSE_IDS.has(course.id) ? { fees: officialCourse.fees } : {}),
            ...(OFFICIAL_FEE_SCHEDULE_COURSE_IDS.has(course.id)
              ? { schedule: officialCourse.schedule }
              : {}),
            ...(OFFICIAL_DURATION_LABEL_COURSE_IDS.has(course.id)
              ? { duration: officialCourse.duration }
              : {}),
            ...(OFFICIAL_IMAGE_COURSE_IDS.has(course.id) ? { image: officialCourse.image } : {}),
          };
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(refreshedCourses));
        localStorage.setItem(COURSE_CATALOG_REFRESH_KEY, COURSE_CATALOG_REFRESH_VERSION);
        return refreshedCourses;
      }
    }
    localStorage.setItem(COURSE_CATALOG_REFRESH_KEY, COURSE_CATALOG_REFRESH_VERSION);
    return COURSES;
  });

  const handleUpdateCourses = (newCourses: Course[]) => {
    setCourses(newCourses);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newCourses));
  };

  const handleResetCourses = () => {
    if (confirm('Reset program catalog back to government TVET default standards?')) {
      setCourses(COURSES);
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  useEffect(() => {
    const handleLocationChange = () => {
      setLocationState(parseLocationFromBrowser());
    };

    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    handleLocationChange();

    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const saved = localStorage.getItem('vibit_analytics');
    let analyticsData = {
      pageViews: {} as Record<string, number>,
      courseClicks: {} as Record<string, number>,
      submissions: 3,
      submissionsByCourse: {} as Record<string, number>,
      timeline: [] as { date: string; views: number; submissions: number }[],
      emailLog: [] as unknown[],
    };
    if (saved) {
      try {
        analyticsData = JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }

    const viewKey = resourceSlug ? `resources/${resourceSlug}` : currentView;
    analyticsData.pageViews = analyticsData.pageViews || {};
    analyticsData.pageViews[viewKey] = (analyticsData.pageViews[viewKey] || 0) + 1;

    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    analyticsData.timeline = analyticsData.timeline || [];
    let todayEntry = analyticsData.timeline.find((t) => t.date === today);
    if (!todayEntry) {
      todayEntry = { date: today, views: 0, submissions: 0 };
      analyticsData.timeline.push(todayEntry);
    }
    todayEntry.views += 1;

    if (analyticsData.timeline.length > 14) {
      analyticsData.timeline = analyticsData.timeline.slice(-14);
    }

    localStorage.setItem('vibit_analytics', JSON.stringify(analyticsData));
  }, [currentView, resourceSlug]);

  const renderActiveView = () => {
    if (GEO_LANDING_KEYS.has(currentView)) {
      return (
        <GeoLandingView
          pageId={currentView}
          setView={setView}
          setSelectedCourseId={setSelectedCourseId}
          courses={courses}
        />
      );
    }

    switch (currentView) {
      case 'home':
        return <HomeView setView={setView} setSelectedCourseId={setSelectedCourseId} />;
      case 'about':
        return <AboutView setView={setView} />;
      case 'courses':
        return (
          <CoursesView
            setView={setView}
            selectedCourseId={selectedCourseId}
            setSelectedCourseId={setSelectedCourseId}
            courses={courses}
          />
        );
      case 'admissions':
        return (
          <AdmissionsView
            setView={setView}
            selectedCourseId={selectedCourseId}
            setSelectedCourseId={setSelectedCourseId}
            courses={courses}
          />
        );
      case 'student-life':
        return <StudentLifeView setView={setView} />;
      case 'resources':
      case 'news-blog':
        return (
          <ResourcesView
            setView={setView}
            setSelectedCourseId={setSelectedCourseId}
            activeSlug={resourceSlug}
          />
        );
      case 'contact':
        return <ContactView setView={setView} />;
      case 'coffee-school-nairobi':
        return (
          <CoffeeSchoolNairobiView
            setView={setView}
            setSelectedCourseId={setSelectedCourseId}
            courses={courses}
          />
        );
      case 'admin':
        return (
          <AdminView
            courses={courses}
            onUpdateCourses={handleUpdateCourses}
            onResetCourses={handleResetCourses}
          />
        );
      default:
        return <HomeView setView={setView} setSelectedCourseId={setSelectedCourseId} />;
    }
  };

  return (
    <AppErrorBoundary>
      <div className="flex flex-col min-h-screen bg-[#FAF6F0]" id="app-root-container">
        <SEOHead currentView={currentView} resourceSlug={resourceSlug} />
        <Navbar currentView={currentView} setView={setView} />

        <main className="flex-grow overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={resourceSlug ? `resources-${resourceSlug}` : currentView}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer setView={setView} />
      </div>
    </AppErrorBoundary>
  );
}
