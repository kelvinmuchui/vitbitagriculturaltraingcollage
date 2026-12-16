import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Upload, X, Check, ArrowRight, BookOpen, CheckCircle2, 
  Calendar, AlertCircle, FileText, Phone, MessageSquare, 
  Sparkles, Zap, ShieldCheck, HelpCircle, Mail 
} from 'lucide-react';
import { Course } from '../types';
import { getCourseFirstPeriodFee, getCourseTotalFees } from '../utils/courseFees';
import { downloadEnrollmentConfirmationForm } from '../utils/downloadForm';
import {
  buildApplicationMailtoHref,
  extractErrorMessage,
  SCHOOL_EMAIL,
  TVET_REG_NUMBER,
} from '../utils/emailDelivery';

interface ApplicationFormProps {
  courses: Course[];
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
  setView: (view: string) => void;
}

export default function ApplicationForm({
  courses,
  selectedCourseId,
  setSelectedCourseId,
  setView
}: ApplicationFormProps) {
  // Mode selection: Quick 1-Minute Apply (default) vs Full Form
  const [applyMode, setApplyMode] = useState<'quick' | 'full'>('quick');

  // Application Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    nationalId: '',
    dateOfBirth: '',
    address: '',
    courseId: selectedCourseId || (courses[0]?.id || 'barista-skills'),
    priorExperience: 'none',
    academicGrade: 'C',
    parentName: '',
    parentPhone: '',
    parentRelationship: 'Father/Mother',
    motivation: ''
  });

  // Optional file uploads
  const [enrollmentFormFile, setEnrollmentFormFile] = useState<File | null>(null);
  const [idPassportFile, setIdPassportFile] = useState<File | null>(null);
  const [kcseCertFile, setKcseCertFile] = useState<File | null>(null);

  // Submission and Interview states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [submissionError, setSubmissionError] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [submittedTimestamp, setSubmittedTimestamp] = useState('');
  const [emailStatuses, setEmailStatuses] = useState<{
    admin: string;
    student: string;
    error: string;
  }>({ admin: 'pending', student: 'pending', error: '' });
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewTime, setInterviewTime] = useState('');
  const [interviewBooked, setInterviewBooked] = useState(false);

  // Sync when selectedCourseId changes from outside (e.g. from catalog)
  useEffect(() => {
    if (selectedCourseId) {
      setFormData(prev => ({ ...prev, courseId: selectedCourseId }));
    }
  }, [selectedCourseId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (name === 'courseId') {
      setSelectedCourseId(value);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.email.trim()) {
      return;
    }
    setIsSubmitting(true);
    setSubmissionError('');

    const selCourse = courses.find(c => c.id === formData.courseId) || courses[0];
    const requestBody = new FormData();
    const applicationFields = [
      'fullName', 'email', 'phone', 'nationalId', 'dateOfBirth', 'address',
      'courseId', 'priorExperience', 'academicGrade', 'parentName',
      'parentPhone', 'parentRelationship', 'motivation',
    ] as const;
    applicationFields.forEach((key) => requestBody.append(key, formData[key]));
    requestBody.set('fullName', formData.fullName.trim());
    requestBody.set('email', formData.email.trim());
    requestBody.set('phone', formData.phone.trim());
    requestBody.set('courseName', selCourse?.title || formData.courseId);
    requestBody.set('applyMode', applyMode);
    if (enrollmentFormFile) requestBody.append('enrollmentFormFile', enrollmentFormFile);
    if (idPassportFile) requestBody.append('idPassportFile', idPassportFile);
    if (kcseCertFile) requestBody.append('kcseCertFile', kcseCertFile);

    let appCode = '';
    let appEmail = formData.email.trim();
    let appTimestamp = new Date().toISOString();
    let adminStatus = 'not_configured';
    let studentStatus = 'not_configured';
    let emailError = '';

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: requestBody,
      });
      const rawText = await response.text();
      let result: any = null;
      if (rawText) {
        try {
          result = JSON.parse(rawText);
        } catch {
          result = null;
        }
      }
      if (!response.ok || !result?.ok || !result.application) {
        const plainTextFallback = rawText && !rawText.trim().startsWith('<')
          ? rawText.trim().split('\n')[0].slice(0, 180)
          : '';
        const apiError = extractErrorMessage(
          result?.error ?? result,
          plainTextFallback || `Application service returned HTTP ${response.status}.`,
        );
        throw new Error(apiError);
      }

      appCode = result.application.generatedCode;
      appEmail = result.application.email || appEmail;
      appTimestamp = result.application.timestamp;
      adminStatus = result.application.adminEmailStatus || 'not_configured';
      studentStatus = result.application.studentEmailStatus || 'not_configured';
      emailError = result.application.emailError || '';
    } catch (error) {
      console.error('Application submission failed:', error);
      setSubmissionError(
        extractErrorMessage(
          error,
          'Could not submit your application right now. Please try again or contact admissions via WhatsApp.',
        ),
      );
      setIsSubmitting(false);
      return;
    }

    setGeneratedCode(appCode);
    setSubmittedEmail(appEmail);
    setSubmittedTimestamp(appTimestamp);
    setEmailStatuses({
      admin: adminStatus,
      student: studentStatus,
      error: emailError,
    });

    // Keep anonymous page analytics in this browser; application records are stored server-side.
    const currentAnalyticsLocal = localStorage.getItem('vibit_analytics');
    let analyticsData = {
      pageViews: {},
      courseClicks: {},
      submissions: 0,
      submissionsByCourse: {},
      timeline: [],
      emailLog: [] as Array<{ id: string; to: string; subject: string; body: string; timestamp: string; status: string }>
    };
    if (currentAnalyticsLocal) {
      try { analyticsData = JSON.parse(currentAnalyticsLocal); } catch (err) {}
    }
    analyticsData.submissions = (analyticsData.submissions || 0) + 1;
    analyticsData.submissionsByCourse = analyticsData.submissionsByCourse || {};
    analyticsData.submissionsByCourse[formData.courseId] = (analyticsData.submissionsByCourse[formData.courseId] || 0) + 1;
    
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    analyticsData.timeline = analyticsData.timeline || [];
    let todayEntry = analyticsData.timeline.find((t: any) => t.date === today);
    if (!todayEntry) {
      todayEntry = { date: today, views: 0, submissions: 0 };
      analyticsData.timeline.push(todayEntry);
    }
    todayEntry.submissions += 1;
    analyticsData.emailLog = analyticsData.emailLog || [];
    analyticsData.emailLog.push(
      {
        id: `email-${Date.now()}-school`,
        to: SCHOOL_EMAIL,
        subject: `New VIBIT Admission Application: ${formData.fullName.trim()} (${appCode})`,
        body: `${formData.fullName.trim()} (${formData.phone.trim()}) applied for ${selCourse?.title || formData.courseId} via ${applyMode === 'quick' ? 'Quick Apply' : 'Full Form'}.`,
        timestamp: appTimestamp,
        status: adminStatus,
      },
      {
        id: `email-${Date.now()}-student`,
        to: appEmail,
        subject: `VIBIT Admission Confirmation — ${appCode}`,
        body: `Applicant confirmation sent to ${appEmail} for ${selCourse?.title || formData.courseId}.`,
        timestamp: appTimestamp,
        status: studentStatus,
      },
    );
    localStorage.setItem('vibit_analytics', JSON.stringify(analyticsData));

    setIsSubmitting(false);
    setSubmissionSuccess(true);
  };

  const handleBookInterview = (e: React.FormEvent) => {
    e.preventDefault();
    if (interviewDate && interviewTime) {
      setInterviewBooked(true);
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      nationalId: '',
      dateOfBirth: '',
      address: '',
      courseId: courses[0]?.id || 'barista-skills',
      priorExperience: 'none',
      academicGrade: 'C',
      parentName: '',
      parentPhone: '',
      parentRelationship: 'Father/Mother',
      motivation: ''
    });
    setEnrollmentFormFile(null);
    setIdPassportFile(null);
    setKcseCertFile(null);
    setSubmissionSuccess(false);
    setSubmissionError('');
    setGeneratedCode('');
    setSubmittedEmail('');
    setSubmittedTimestamp('');
    setEmailStatuses({ admin: 'pending', student: 'pending', error: '' });
    setInterviewDate('');
    setInterviewTime('');
    setInterviewBooked(false);
  };

  const currentCourse = courses.find(c => c.id === formData.courseId) || courses[0];
  const currentCourseFirstPeriodFee = currentCourse ? getCourseFirstPeriodFee(currentCourse.schedule) : undefined;
  const currentCourseApplicationFee = currentCourseFirstPeriodFee
    ?? (currentCourse ? getCourseTotalFees(currentCourse.fees) : undefined);

  return (
    <div className="bg-white border border-gray-100 rounded-3xl p-6 sm:p-10 shadow-xl min-h-[550px] flex flex-col justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        {!submissionSuccess ? (
          <motion.form 
            key="admission-form"
            onSubmit={handleFormSubmit} 
            className="space-y-7 w-full"
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 15 }}
            transition={{ duration: 0.35 }}
          >
            {submissionError && (
              <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {submissionError}
              </div>
            )}

            {/* Form Mode Selector: Quick 1-Minute Apply vs Detailed Form */}
            <div className="space-y-3 pb-2 border-b border-gray-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold text-[#C28A4E] uppercase tracking-widest block">Direct Admissions Desk</span>
                  <h2 className="font-serif text-2xl font-bold text-gray-900">Choose How You Want to Apply</h2>
                </div>
                <span className="inline-flex items-center text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 self-start sm:self-auto">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                  Ongoing Intake Open
                </span>
              </div>

              {/* Mode Switcher Buttons */}
              <div className="bg-[#FAF6F0] p-1.5 rounded-2xl border border-[#2E221C]/10 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <button
                  type="button"
                  id="tab-quick-apply"
                  onClick={() => setApplyMode('quick')}
                  className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                    applyMode === 'quick'
                      ? 'bg-white text-emerald-900 shadow-sm border border-emerald-300'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Zap className="h-4 w-4 text-emerald-600" />
                  <span>⚡ 1-Minute Quick Apply</span>
                </button>
                <button
                  type="button"
                  id="tab-full-apply"
                  onClick={() => setApplyMode('full')}
                  className={`py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                    applyMode === 'full'
                      ? 'bg-white text-[#2E221C] shadow-sm border border-[#C28A4E]/30'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <FileText className="h-4 w-4 text-[#C28A4E]" />
                  <span>📋 Detailed Academic Form</span>
                </button>
              </div>
            </div>

            {/* MODE A: 1-MINUTE QUICK APPLY (SUPER SIMPLE) */}
            {applyMode === 'quick' ? (
              <div className="space-y-6">
                <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4.5 flex items-start space-x-3 text-emerald-950 text-xs">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-sm font-bold text-emerald-950">Simple 3-Step Enrollment / Maombi Rahisi</strong>
                    <p className="text-emerald-800 text-xs mt-0.5 leading-relaxed">
                      Hakuna haja ya vyeti sasa! Enter your name and phone number below. Our admissions officer will call or WhatsApp you directly to confirm your spot.
                    </p>
                  </div>
                </div>

                {/* 1. Full Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center justify-between" htmlFor="quickFullName">
                    <span>1. Your Full Name (Jina Lako Kamili) *</span>
                    <span className="text-[10px] text-emerald-700 font-bold uppercase">Required</span>
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    id="quickFullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. John Mwangi or Mary Chebet"
                    className="w-full bg-gray-50 border-2 border-gray-200 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-3.5 text-base text-gray-900 transition-all font-medium"
                    required
                  />
                </div>

                {/* 2. Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center justify-between" htmlFor="quickPhone">
                    <span>2. Phone Number (Nambari ya Simu - WhatsApp / M-Pesa) *</span>
                    <span className="text-[10px] text-emerald-700 font-bold uppercase">Required</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    id="quickPhone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="e.g. 0712 345 678"
                    className="w-full bg-gray-50 border-2 border-gray-200 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-3.5 text-base text-gray-900 transition-all font-medium"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center justify-between" htmlFor="quickEmail">
                    <span>3. Email Address (Barua Pepe) *</span>
                    <span className="text-[10px] text-emerald-700 font-bold uppercase">Required for confirmation</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    id="quickEmail"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="e.g. samuel@gmail.com"
                    className="w-full bg-gray-50 border-2 border-gray-200 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-3.5 text-base text-gray-900 transition-all font-medium"
                    required
                  />
                </div>

                {/* 3. Program Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center justify-between" htmlFor="quickCourseId">
                    <span>4. Choose Your Program (Chagua Kozi Unayotaka) *</span>
                    <span className="text-[10px] text-emerald-700 font-bold uppercase">Required</span>
                  </label>
                  <select
                    name="courseId"
                    id="quickCourseId"
                    value={formData.courseId}
                    onChange={handleInputChange}
                    className="w-full bg-gray-50 border-2 border-gray-200 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-3.5 text-sm sm:text-base text-gray-900 transition-all font-bold cursor-pointer"
                    required
                  >
                    {courses.map(course => {
                      const firstPeriodFee = getCourseFirstPeriodFee(course.schedule);
                      const applicationFee = firstPeriodFee ?? getCourseTotalFees(course.fees);
                      const feeLabel = firstPeriodFee === undefined ? 'Program fee' : 'Semester 1';
                      return (
                        <option key={course.id} value={course.id}>
                          {course.title} — ({course.duration}) — {feeLabel}: KSh {applicationFee.toLocaleString()}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Program Summary Card */}
                {currentCourse && (
                  <div className="bg-[#FAF6F0] rounded-2xl p-4.5 border border-[#C28A4E]/30 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-sm text-[#2E221C]">
                      <span>{currentCourse.title}</span>
                      <span className="text-[#C28A4E] font-black text-base">
                        {currentCourseFirstPeriodFee === undefined ? 'Program fee' : 'First Semester Fee'}: KSh {currentCourseApplicationFee?.toLocaleString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#2E221C]/80 leading-relaxed">
                      {currentCourse.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-semibold text-[#8E7C74]">
                      <span className="bg-white px-2.5 py-1 rounded-md border border-[#2E221C]/10">⏳ Duration: {currentCourse.duration}</span>
                      <span className="bg-white px-2.5 py-1 rounded-md border border-[#2E221C]/10">🎓 Award: {currentCourse.level}</span>
                      <span className="bg-white px-2.5 py-1 rounded-md border border-[#2E221C]/10">📅 Next Cohort: Ongoing</span>
                    </div>
                  </div>
                )}

                {/* 5. Town / Location (Optional) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center justify-between" htmlFor="quickAddress">
                    <span>5. Your Town or Area (Mahali Unapoishi) - Optional</span>
                    <span className="text-[10px] text-gray-400 font-normal lowercase">optional</span>
                  </label>
                  <input
                    type="text"
                    name="address"
                    id="quickAddress"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="e.g. Nairobi, Kiambu, Nyeri, Nakuru, Machakos, Eldoret..."
                    className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all font-medium"
                  />
                </div>

                {/* Big Action Submit Button */}
                <div className="space-y-3 pt-3">
                  <button
                    type="submit"
                    id="submit-quick-application"
                    disabled={isSubmitting || !formData.fullName.trim() || !formData.phone.trim() || !formData.email.trim()}
                    className={`w-full py-4 rounded-xl font-black text-base tracking-wide shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                      (!formData.fullName.trim() || !formData.phone.trim() || !formData.email.trim())
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Submitting Your Application...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-5 w-5" />
                        <span>Submit Application</span>
                        <ArrowRight className="h-5 w-5 ml-1" />
                      </>
                    )}
                  </button>

                  {/* Instant WhatsApp Action Link */}
                  <a
                    href={`https://wa.me/254708137992?text=${encodeURIComponent(
                      `Hello VIBIT College Admissions, my name is ${formData.fullName || '[My Name]'} and my phone number is ${formData.phone || '[My Phone]'}. I would like to apply for ${currentCourse?.title || 'admission'}. Please assist me with enrollment.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 bg-white hover:bg-gray-50 text-emerald-700 font-bold text-xs rounded-xl border-2 border-emerald-600/30 transition-all flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
                  >
                    <MessageSquare className="h-4 w-4 text-emerald-600" />
                    <span>Prefer WhatsApp? Click to Apply via WhatsApp (+254 708 137 992)</span>
                  </a>
                </div>

                {/* Reassurance Footer */}
                <div className="text-center pt-2 space-y-1">
                  <p className="text-[11px] text-gray-600 font-medium">
                    🔒 100% Free Application • Sent to <strong className="text-gray-900">{SCHOOL_EMAIL}</strong> &amp; confirmation sent to your entered email
                  </p>
                  <p className="text-[10px] text-emerald-800 font-bold">
                    🏛️ TVETA Registered Institution: <span className="font-mono">{TVET_REG_NUMBER}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setApplyMode('full')}
                    className="mt-2 text-xs font-bold text-[#C28A4E] hover:text-[#A4713C] underline cursor-pointer inline-block"
                  >
                    Want to enter complete academic details or attach documents? Switch to Full Form.
                  </button>
                </div>
              </div>
            ) : (
              /* MODE B: DETAILED TVET ACADEMIC FORM */
              <div className="space-y-8">
                
                {/* Back to Quick mode hint */}
                <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900">
                  <span>Looking for the simple 3-field application?</span>
                  <button
                    type="button"
                    onClick={() => setApplyMode('quick')}
                    className="font-bold text-emerald-700 hover:underline flex items-center space-x-1 cursor-pointer"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    <span>Switch to 1-Minute Apply</span>
                  </button>
                </div>

                {/* Download Official College Enrollment Form Banner */}
                <div className="bg-gradient-to-r from-[#2E221C] via-[#3D2E26] to-[#2E221C] text-white p-6 rounded-2xl border border-[#C28A4E]/30 shadow-md space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-[#C28A4E] uppercase tracking-widest block">Optional Document</span>
                      <h3 className="font-serif text-lg font-bold text-white">VIBIT College Enrollment Confirmation Form</h3>
                      <p className="text-xs text-gray-300 leading-relaxed max-w-xl">
                        You can generate a pre-filled confirmation form for your personal records, or print and bring it on orientation day.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadEnrollmentConfirmationForm({
                        fullName: formData.fullName,
                        email: formData.email,
                        phone: formData.phone,
                        courseName: currentCourse?.title || formData.courseId,
                        nationalId: formData.nationalId,
                        dateOfBirth: formData.dateOfBirth,
                        address: formData.address,
                        parentName: formData.parentName,
                        parentPhone: formData.parentPhone
                      })}
                      className="px-5 py-3 bg-[#C28A4E] hover:bg-[#A4713C] text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center space-x-2 shrink-0 cursor-pointer"
                    >
                      <FileText className="h-4 w-4" />
                      <span>Download Form</span>
                    </button>
                  </div>
                </div>

                {/* Section A: Student Information */}
                <div className="space-y-4">
                  <h3 className="font-serif text-base font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center space-x-2">
                    <span className="h-2 w-2 rounded-full bg-[#C28A4E]"></span>
                    <span>1. Student Personal Information</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="fullName">Full Legal Name *</label>
                      <input
                        type="text"
                        name="fullName"
                        id="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        placeholder="e.g. Samuel Mwangi"
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs"
                        required
                      />
                    </div>

                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="phone">Phone Number (WhatsApp / M-Pesa) *</label>
                      <input
                        type="tel"
                        name="phone"
                        id="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="e.g. +254 722 000 000"
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs"
                        required
                      />
                    </div>

                    {/* Email */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="email">Email Address (Required for confirmation) *</label>
                      <input
                        type="email"
                        name="email"
                        id="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="e.g. samuel@gmail.com"
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs"
                        required
                      />
                    </div>

                    {/* National ID / Birth Cert */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="nationalId">National ID / Birth Cert (Optional)</label>
                      <input
                        type="text"
                        name="nationalId"
                        id="nationalId"
                        value={formData.nationalId}
                        onChange={handleInputChange}
                        placeholder="e.g. 34567890"
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs"
                      />
                    </div>

                    {/* Date of Birth */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="dateOfBirth">Date of Birth (Optional)</label>
                      <input
                        type="date"
                        name="dateOfBirth"
                        id="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs"
                      />
                    </div>

                    {/* Address */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="address">Town / County (Optional)</label>
                      <input
                        type="text"
                        name="address"
                        id="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        placeholder="e.g. Nairobi, Kiambu, Nyeri..."
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Section B: Next of Kin */}
                <div className="space-y-4">
                  <h3 className="font-serif text-base font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center space-x-2">
                    <span className="h-2 w-2 rounded-full bg-[#C28A4E]"></span>
                    <span>2. Emergency Contact / Guardian (Optional)</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="space-y-1.5 sm:col-span-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="parentName">Guardian Name</label>
                      <input
                        type="text"
                        name="parentName"
                        id="parentName"
                        value={formData.parentName}
                        onChange={handleInputChange}
                        placeholder="e.g. Grace Mwangi"
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs font-medium"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="parentPhone">Guardian Phone</label>
                      <input
                        type="tel"
                        name="parentPhone"
                        id="parentPhone"
                        value={formData.parentPhone}
                        onChange={handleInputChange}
                        placeholder="e.g. +254 722 000 000"
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs font-medium"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="parentRelationship">Relationship</label>
                      <select
                        name="parentRelationship"
                        id="parentRelationship"
                        value={formData.parentRelationship}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs font-medium cursor-pointer"
                      >
                        <option value="Father">Father</option>
                        <option value="Mother">Mother</option>
                        <option value="Legal Guardian">Legal Guardian</option>
                        <option value="Sponsor">Sponsor / Employer</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section C: Program Selection */}
                <div className="space-y-4 pt-2">
                  <h3 className="font-serif text-base font-bold text-gray-900 border-b border-gray-100 pb-2 flex items-center space-x-2">
                    <span className="h-2 w-2 rounded-full bg-[#C28A4E]"></span>
                    <span>3. Program Selection</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="fullCourseId">Program of Study *</label>
                      <select
                        name="courseId"
                        id="fullCourseId"
                        value={formData.courseId}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs font-semibold cursor-pointer"
                        required
                      >
                        {courses.map(course => {
                          const firstPeriodFee = getCourseFirstPeriodFee(course.schedule);
                          const applicationFee = firstPeriodFee ?? getCourseTotalFees(course.fees);
                          const feeLabel = firstPeriodFee === undefined ? 'Program fee' : 'Semester 1';
                          return (
                            <option key={course.id} value={course.id}>
                              {course.title} ({course.duration}) — {feeLabel}: KSh {applicationFee.toLocaleString()}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="space-y-1.5 sm:col-span-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="academicGrade">Academic Grade</label>
                      <select
                        name="academicGrade"
                        id="academicGrade"
                        value={formData.academicGrade}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs cursor-pointer"
                      >
                        <option value="A">Grade A / B</option>
                        <option value="C">Grade C</option>
                        <option value="D">Grade D / Plain</option>
                        <option value="Open">Open Practical Entry</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="priorExperience">Prior Coffee / Farm Experience (Optional)</label>
                      <select
                        name="priorExperience"
                        id="priorExperience"
                        value={formData.priorExperience}
                        onChange={handleInputChange}
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs cursor-pointer"
                      >
                        <option value="none">None / Beginner</option>
                        <option value="one_year">Less than 1 - 2 Years</option>
                        <option value="three_plus">3+ Years Industry Experience</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider" htmlFor="motivation">Career Goal / Additional Notes (Optional)</label>
                      <input
                        type="text"
                        name="motivation"
                        id="motivation"
                        value={formData.motivation}
                        onChange={handleInputChange}
                        placeholder="e.g. Looking for January intake, evening shift..."
                        className="w-full bg-gray-50 border border-gray-200 focus:border-gray-900 focus:bg-white rounded-xl px-4 py-3 text-sm text-gray-900 transition-all shadow-xs"
                      />
                    </div>
                  </div>
                </div>

                {/* Section D: Optional Document Uploads */}
                <div className="space-y-4 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-gray-100 pb-2">
                    <h3 className="font-serif text-base font-bold text-gray-900 flex items-center space-x-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      <span>4. Document Uploads (100% Optional)</span>
                    </h3>
                    <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      You can also bring paper copies to campus!
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Attach PDF, JPG, or PNG documents up to 5 MB each.                     Documents are stored securely with your application for registrar review. If you do not have them now, you can bring physical copies to campus.
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Slot 1: Enrollment Form */}
                    <div className={`p-4 rounded-2xl border-2 border-dashed transition-all ${enrollmentFormFile ? 'border-emerald-500 bg-emerald-50/20' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-gray-900">Enrollment Form</span>
                        {enrollmentFormFile ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <FileText className="h-4 w-4 text-[#C28A4E]" />}
                      </div>
                      <p className="text-[10px] text-gray-500 mb-2">Optional attachment</p>
                      {enrollmentFormFile ? (
                        <div className="flex items-center justify-between bg-white p-2 rounded-xl border border-emerald-200 text-xs">
                          <span className="truncate max-w-[120px] font-medium text-emerald-800">{enrollmentFormFile.name}</span>
                          <button type="button" onClick={() => setEnrollmentFormFile(null)} className="text-rose-600 hover:text-rose-800 p-1">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="block text-center py-2 px-3 bg-white border border-gray-200 hover:border-gray-900 rounded-xl text-xs font-bold text-gray-700 cursor-pointer transition-all shadow-xs">
                          Attach Form
                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setEnrollmentFormFile(e.target.files[0]);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>

                    {/* Slot 2: National ID / Passport */}
                    <div className={`p-4 rounded-2xl border-2 border-dashed transition-all ${idPassportFile ? 'border-emerald-500 bg-emerald-50/20' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-gray-900">ID / Passport</span>
                        {idPassportFile ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <Upload className="h-4 w-4 text-[#C28A4E]" />}
                      </div>
                      <p className="text-[10px] text-gray-500 mb-2">Optional photo/scan</p>
                      {idPassportFile ? (
                        <div className="flex items-center justify-between bg-white p-2 rounded-xl border border-emerald-200 text-xs">
                          <span className="truncate max-w-[120px] font-medium text-emerald-800">{idPassportFile.name}</span>
                          <button type="button" onClick={() => setIdPassportFile(null)} className="text-rose-600 hover:text-rose-800 p-1">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="block text-center py-2 px-3 bg-white border border-gray-200 hover:border-gray-900 rounded-xl text-xs font-bold text-gray-700 cursor-pointer transition-all shadow-xs">
                          Attach ID Photo
                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setIdPassportFile(e.target.files[0]);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>

                    {/* Slot 3: KCSE Cert / Slip */}
                    <div className={`p-4 rounded-2xl border-2 border-dashed transition-all ${kcseCertFile ? 'border-emerald-500 bg-emerald-50/20' : 'border-gray-200 bg-gray-50'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-gray-900">Result Slip / Cert</span>
                        {kcseCertFile ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <BookOpen className="h-4 w-4 text-[#C28A4E]" />}
                      </div>
                      <p className="text-[10px] text-gray-500 mb-2">Optional photo/scan</p>
                      {kcseCertFile ? (
                        <div className="flex items-center justify-between bg-white p-2 rounded-xl border border-emerald-200 text-xs">
                          <span className="truncate max-w-[120px] font-medium text-emerald-800">{kcseCertFile.name}</span>
                          <button type="button" onClick={() => setKcseCertFile(null)} className="text-rose-600 hover:text-rose-800 p-1">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <label className="block text-center py-2 px-3 bg-white border border-gray-200 hover:border-gray-900 rounded-xl text-xs font-bold text-gray-700 cursor-pointer transition-all shadow-xs">
                          Attach Result Slip
                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                setKcseCertFile(e.target.files[0]);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                </div>

                {/* Submit Full Form Button */}
                <div className="space-y-3 pt-2">
                  <button
                    type="submit"
                    id="submit-full-admissions-form"
                    disabled={isSubmitting || !formData.fullName.trim() || !formData.phone.trim() || !formData.email.trim()}
                    className={`w-full py-4 rounded-xl font-bold text-base tracking-wide shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                      (!formData.fullName.trim() || !formData.phone.trim() || !formData.email.trim())
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                        : 'bg-[#2E221C] hover:bg-[#110E0C] text-white shadow-md'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Submitting Your Application...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Application</span>
                        <ArrowRight className="h-5 w-5" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.form>
        ) : (
          /* SUCCESS FLOW */
          <motion.div 
            key="success-admissions"
            className="space-y-8 text-center py-6 w-full"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35 }}
          >
            <div className="bg-emerald-100 h-20 w-20 flex items-center justify-center rounded-full text-emerald-800 mx-auto border-2 border-emerald-400 shadow-md">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
            </div>
            
            <div className="space-y-3">
              <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2E221C]">Application Received</h3>
              <p className="text-sm text-[#2E221C]/80 max-w-md mx-auto leading-relaxed">
                Your application for <strong>{currentCourse?.title || 'your chosen course'}</strong> has been saved. Your application code is <strong>{generatedCode}</strong>.
              </p>
            </div>

            <div className="max-w-md mx-auto rounded-2xl border border-gray-200 bg-gray-50 p-4 text-left space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#2E221C] flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-[#C28A4E]" />
                  <span>Email delivery status</span>
                </h4>
                <span className="text-[10px] font-mono font-bold text-gray-500">{TVET_REG_NUMBER}</span>
              </div>
              <p className="text-xs text-gray-700">
                School inbox ({SCHOOL_EMAIL}):{' '}
                <strong className={emailStatuses.admin === 'sent' ? 'text-emerald-700' : 'text-amber-800'}>
                  {emailStatuses.admin === 'sent'
                    ? 'Sent via Gmail SMTP'
                    : emailStatuses.admin === 'not_configured'
                      ? 'Pending Gmail App Password setup on server'
                      : emailStatuses.admin === 'failed'
                        ? 'Could not auto-send — use Email App button below'
                        : 'Pending'}
                </strong>
              </p>
              <p className="text-xs text-gray-700">
                Your confirmation ({submittedEmail || formData.email}):{' '}
                <strong className={emailStatuses.student === 'sent' ? 'text-emerald-700' : 'text-amber-800'}>
                  {emailStatuses.student === 'sent'
                    ? `Sent to ${submittedEmail || formData.email}`
                    : emailStatuses.student === 'not_configured'
                      ? `Pending Gmail App Password on server — save your admission code below`
                      : emailStatuses.student === 'failed'
                        ? `Could not send to ${submittedEmail || formData.email} — save your admission code below`
                        : 'Pending'}
                </strong>
              </p>
              {emailStatuses.error && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2.5 leading-relaxed">
                  {emailStatuses.error}
                </p>
              )}
              <a
                href={buildApplicationMailtoHref({
                  ...formData,
                  email: submittedEmail || formData.email,
                  courseName: currentCourse?.title || formData.courseId,
                  generatedCode,
                  timestamp: submittedTimestamp || new Date().toISOString(),
                  applyMode,
                  documentNames: [enrollmentFormFile, idPassportFile, kcseCertFile]
                    .filter((file): file is File => Boolean(file))
                    .map((file) => file.name),
                })}
                className="w-full inline-flex items-center justify-center space-x-2 bg-white hover:bg-[#FAF6F0] text-[#2E221C] border border-[#2E221C]/20 font-bold text-xs py-2.5 px-4 rounded-xl transition-all shadow-2xs"
              >
                <Mail className="h-4 w-4 text-[#C28A4E]" />
                <span>Forward Copy to Admissions via Email App</span>
              </a>
            </div>

            {/* Code Card */}
            <div className="bg-[#FAF6F0] p-6 rounded-2xl border-2 border-[#C28A4E]/40 inline-block min-w-[320px] max-w-full shadow-sm">
              <span className="text-[11px] uppercase font-bold text-[#8E7C74] tracking-wider block">Your Official Admission Code:</span>
              <div className="font-mono text-2xl sm:text-3xl font-black text-[#2E221C] tracking-widest mt-1">
                {generatedCode}
              </div>
              <span className="text-[10px] text-emerald-700 block mt-1.5 font-bold uppercase">Save this code for your admission records</span>
            </div>

            {/* Instant WhatsApp Confirmation */}
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-5 text-left space-y-3 max-w-md mx-auto">
              <div className="flex items-center space-x-2 text-emerald-950 font-bold text-sm">
                <MessageSquare className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>Instant WhatsApp Confirmation</span>
              </div>
              <p className="text-xs text-emerald-800 leading-relaxed">
                Want an immediate response? Click below to send your application code directly to our admissions officer on WhatsApp.
              </p>
              <a
                href={`https://wa.me/254708137992?text=${encodeURIComponent(
                  `Hello VIBIT College Admissions, I have just submitted my application online. My admission code is ${generatedCode} for ${currentCourse?.title}. My name is ${formData.fullName}. Please confirm my intake spot.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Chat on WhatsApp (+254 708 137 992)</span>
              </a>
              <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-emerald-900 font-semibold">
                <span>Or Call:</span>
                <a href="tel:0708137992" className="underline hover:text-emerald-700 font-bold">0708 137992</a>
                <span>/</span>
                <a href="tel:0759065090" className="underline hover:text-emerald-700 font-bold">0759 065 090</a>
              </div>
            </div>

            {/* Interview Scheduler Block */}
            {!interviewBooked ? (
              <div className="bg-white border border-[#2E221C]/15 rounded-2xl p-6 text-left space-y-4 max-w-md mx-auto">
                <div className="flex items-start space-x-3">
                  <Calendar className="h-5 w-5 text-[#C28A4E] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-[#2E221C]">Optional: Book Orientation Review</h4>
                    <p className="text-[11px] text-[#2E221C]/70">Choose a convenient date below for a quick conversation with our registrar board (Virtual or On-Campus).</p>
                  </div>
                </div>

                <form onSubmit={handleBookInterview} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#2E221C] uppercase tracking-wider" htmlFor="interviewDate">Select Date</label>
                      <input
                        type="date"
                        name="interviewDate"
                        id="interviewDate"
                        value={interviewDate}
                        onChange={(e) => setInterviewDate(e.target.value)}
                        className="w-full bg-[#FAF6F0] border border-[#2E221C]/15 rounded-xl px-3 py-2 text-xs text-[#2E221C]"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-[#2E221C] uppercase tracking-wider" htmlFor="interviewTime">Select Time</label>
                      <select
                        name="interviewTime"
                        id="interviewTime"
                        value={interviewTime}
                        onChange={(e) => setInterviewTime(e.target.value)}
                        className="w-full bg-[#FAF6F0] border border-[#2E221C]/15 rounded-xl px-3 py-2 text-xs text-[#2E221C]"
                        required
                      >
                        <option value="">-- Choose Slot --</option>
                        <option value="09:00 AM">09:00 AM (Morning)</option>
                        <option value="11:30 AM">11:30 AM (Mid-day)</option>
                        <option value="02:30 PM">02:30 PM (Afternoon)</option>
                        <option value="04:00 PM">04:00 PM (Late-day)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="book-interview-btn"
                    className="w-full bg-[#2E221C] hover:bg-[#110E0C] text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
                  >
                    Book Selected Slot
                  </button>
                </form>
              </div>
            ) : (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 text-emerald-800 space-y-2 max-w-md mx-auto">
                <div className="font-bold text-sm flex items-center justify-center space-x-1.5">
                  <Check className="h-4.5 w-4.5" />
                  <span>Orientation Booked!</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Your session is booked for <strong>{interviewDate}</strong> at <strong>{interviewTime}</strong>. We look forward to welcoming you to VIBIT College.
                </p>
              </div>
            )}

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={resetForm}
                className="text-xs font-bold text-[#C28A4E] hover:text-[#A4713C] uppercase tracking-wider cursor-pointer"
              >
                Submit Another Application
              </button>
              <button
                onClick={() => {
                  setView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-xs font-bold text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                Return to Home Page
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
