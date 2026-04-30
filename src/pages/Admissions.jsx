import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { toast } from 'sonner';
import { Upload, Mail, Settings, BarChart3, Download, MessageCircle, FileDown, Heart } from 'lucide-react';

import StudentIdentityForm from '@/components/admissions/StudentIdentityForm';
import TeacherReportForm from '@/components/admissions/TeacherReportForm';
import TeacherReportDisplay from '@/components/admissions/TeacherReportDisplay';
import AcademicGradesSection from '@/components/admissions/AcademicGradesSection';
import SuitabilityAssessment from '@/components/admissions/SuitabilityAssessment';
import QualitativeSummary from '@/components/admissions/QualitativeSummary';
import FileUploadSection from '@/components/admissions/FileUploadSection';
import ScoreDashboard from '@/components/admissions/ScoreDashboard';
import HistoryModal from '@/components/admissions/HistoryModal';
import DynamicFieldsSection from '@/components/admissions/DynamicFieldsSection';
import AnalyticsSummary from '@/components/admissions/AnalyticsSummary';
import FilterAndSort from '@/components/admissions/FilterAndSort';
import TagsManager from '@/components/admissions/TagsManager';
import ChangeHistory from '@/components/admissions/ChangeHistory';
import AdminHelpCard from '@/components/admissions/AdminHelpCard';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const initialFormState = {
  studentName: '',
  studentEmail: '',
  prevSchool: '',
  parentPhone: '',
  attendancePercentage: 0,
  grades: {
    chassidut: 80,
    english: 70,
    math: 75,
    expression: 85
  },
  academicNotes: '',
  suitability: {
    spiritual: 15,
    behavior: 15,
    bylaws: 15,
    social: 6,
    academicFunc: 6,
    background: 3,
    extra: 3,
    test: 12
  },
  bonuses: {
    chabad: false,
    city: false,
    chassidicOrg: false
  },
  qualitative: {
    impression: '',
    qualities: '',
    keyQuote: ''
  },
  certificateFiles: [],
  decision: null
};

export default function Admissions() {
  const [formData, setFormData] = useState(initialFormState);
  const [dynamicFieldsData, setDynamicFieldsData] = useState({});
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [passThreshold, setPassThreshold] = useState(65);
  const [logoUrl, setLogoUrl] = useState(() => localStorage.getItem('admissions_logo_url') || 'https://chabad.org/sites/all/themes/chabad2/logo.png');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [networkLogoUrl, setNetworkLogoUrl] = useState(() => localStorage.getItem('admissions_network_logo_url') || 'https://chabad.org/sites/all/themes/chabad2/logo.png');
  const [isUploadingNetworkLogo, setIsUploadingNetworkLogo] = useState(false);
  const [schoolLogoUrl, setSchoolLogoUrl] = useState('');
  const [filters, setFilters] = useState({ stage: 'all', decision: 'all', scoreRange: 'all' });
  const [sortBy, setSortBy] = useState('-totalScore');
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showTeacherReportForm, setShowTeacherReportForm] = useState(false);
  const [tempSchoolName, setTempSchoolName] = useState('');
  const [tempLogoUrl, setTempLogoUrl] = useState('');
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [showSendModal, setShowSendModal] = useState(false);
  const [sendContact, setSendContact] = useState('');
  const [sendContactType, setSendContactType] = useState('phone');

  const queryClient = useQueryClient();

  useEffect(() => {
    const savedThreshold = localStorage.getItem('inst_pass_threshold_v_final_full');
    if (savedThreshold) setPassThreshold(parseInt(savedThreshold) || 65);
  }, []);

  const handleThresholdChange = (value) => {
    setPassThreshold(value);
    localStorage.setItem('inst_pass_threshold_v_final_full', value.toString());
  };

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try { return await base44.auth.me(); }
      catch { return null; }
    }
  });

  const isAdmin = currentUser?.role === 'admin';

  const { data: userSchools = [] } = useQuery({
    queryKey: ['userSchools'],
    queryFn: () => base44.entities.School.list()
  });

  React.useEffect(() => {
    if (userSchools.length > 0 && !selectedSchool) {
      setSelectedSchool(userSchools[0]);
    }
  }, [userSchools, selectedSchool]);

  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      const allRegistrations = await base44.entities.Registration.filter(
        { schoolId: selectedSchool.id },
        '-created_date'
      );
      return allRegistrations;
    },
    enabled: !!selectedSchool?.id
  });

  const { data: formFields = [] } = useQuery({
    queryKey: ['formFields', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      try {
        return await base44.entities.FormField.filter(
          { schoolId: selectedSchool.id, isActive: true },
          'order'
        );
      } catch (error) {
        console.log('FormField entity not available yet');
        return [];
      }
    },
    enabled: !!selectedSchool?.id,
    retry: false
  });

  const { data: teacherReport } = useQuery({
    queryKey: ['teacherReport', registrations[0]?.id],
    queryFn: async () => {
      if (registrations.length === 0) return null;
      try {
        const reports = await base44.entities.TeacherReport.filter(
          { registrationId: registrations[0]?.id }
        );
        return reports.length > 0 ? reports[0] : null;
      } catch (error) {
        return null;
      }
    },
    enabled: registrations.length > 0
  });

  const handleTouchStart = useCallback((e) => {
    if (window.scrollY === 0) {
      setTouchStart(e.touches[0].clientY);
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (touchStart === 0) return;
    const currentTouch = e.touches[0].clientY;
    const distance = currentTouch - touchStart;
    if (distance > 0 && window.scrollY === 0) {
      setPullDistance(Math.min(distance, 100));
    }
  }, [touchStart]);

  const handleTouchEnd = useCallback(() => {
    if (pullDistance > 60) {
      setIsPulling(true);
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      setTimeout(() => {
        setIsPulling(false);
        setPullDistance(0);
        setTouchStart(0);
      }, 1000);
    } else {
      setPullDistance(0);
      setTouchStart(0);
    }
  }, [pullDistance, queryClient]);

  useEffect(() => {
    const container = document.querySelector('.admissions-container');
    if (container) {
      container.addEventListener('touchstart', handleTouchStart);
      container.addEventListener('touchmove', handleTouchMove);
      container.addEventListener('touchend', handleTouchEnd);
      return () => {
        container.removeEventListener('touchstart', handleTouchStart);
        container.removeEventListener('touchmove', handleTouchMove);
        container.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [handleTouchStart, handleTouchMove, handleTouchEnd]);

  const updateMutation = useMutation({
    mutationFn: async ({ id, data, action, details }) => {
      const changeEntry = {
        timestamp: new Date().toISOString(),
        userId: currentUser?.id || '',
        userName: currentUser?.full_name || 'משתמש',
        action,
        details
      };

      const existingHistory = data.changeHistory || [];
      const updatedData = {
        ...data,
        changeHistory: [...existingHistory, changeEntry]
      };

      return await base44.entities.Registration.update(id, updatedData);
    },
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['registrations'] });
      const previousRegistrations = queryClient.getQueryData(['registrations', selectedSchool?.id]);
      queryClient.setQueryData(['registrations', selectedSchool?.id], (old) => 
        old?.map(reg => reg.id === id ? { ...reg, ...data } : reg) || []
      );
      return { previousRegistrations };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['registrations', selectedSchool?.id], context.previousRegistrations);
      toast.error('שגיאה בעדכון');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      toast.success('עודכן בהצלחה');
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      console.log('Saving data:', data);

      const changeEntry = {
        timestamp: new Date().toISOString(),
        userId: currentUser?.id || '',
        userName: currentUser?.full_name || 'משתמש',
        action: 'רישום נוצר',
        details: `נוצר רישום עבור ${data.studentName}`
      };

      const dataWithHistory = {
        ...data,
        changeHistory: [changeEntry]
      };

      const registration = await base44.entities.Registration.create(dataWithHistory);

      if (data.decision === 'התקבלה') {
        try {
          await base44.functions.invoke('sendClassmateSelectionEmail', {
            registrationId: registration.id,
            schoolId: selectedSchool?.id,
            studentName: data.studentName,
            studentEmail: data.studentEmail,
            totalScore: data.totalScore
          });
        } catch (error) {
          console.error('Error sending email:', error);
        }
      }

      return registration;
    },
    onMutate: async (data) => {
      await queryClient.cancelQueries({ queryKey: ['registrations', selectedSchool?.id] });
      const previousRegistrations = queryClient.getQueryData(['registrations', selectedSchool?.id]);
      const tempRegistration = { ...data, id: 'temp-' + Date.now(), created_date: new Date().toISOString() };
      queryClient.setQueryData(['registrations', selectedSchool?.id], (old) => 
        [tempRegistration, ...(old || [])]
      );
      return { previousRegistrations };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(['registrations', selectedSchool?.id], context.previousRegistrations);
      toast.error('שגיאה בשמירה: ' + (err.message || 'שגיאה לא ידועה'));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['registrations', selectedSchool?.id] });
      toast.success('שמירה התבצעה בהצלחה וקישור בחירה נשלח לדוא"ל התלמידה');
      setFormData(initialFormState);
      setDynamicFieldsData({});
    },
  });

  const { academicScore, suitabilityScore, bonusScore, totalScore } = useMemo(() => {
    const { suitability, bonuses, grades } = formData;

    const suitabilityWeights = selectedSchool?.scoringWeights?.suitabilityWeights || {
      spiritual: 20, behavior: 20, bylaws: 20, social: 10,
      academicFunc: 10, background: 5, extra: 5, test: 10
    };
    const academicAverage = (grades.chassidut + grades.english + grades.math + grades.expression) / 4;
    const academic = academicAverage / 5;

    const suitabilitySum =
    suitability.spiritual +
    suitability.behavior +
    suitability.bylaws +
    suitability.social +
    suitability.academicFunc +
    suitability.background +
    suitability.extra +
    suitability.test;
    const suitability_score = suitabilitySum * 0.8;

    const bonus =
    (bonuses.chabad ? 1 : 0) +
    (bonuses.city ? 1 : 0) +
    (bonuses.chassidicOrg ? 1 : 0);

    const total = Math.round(academic + suitability_score + bonus);

    return {
      academicScore: Math.round(academic),
      suitabilityScore: Math.round(suitability_score),
      bonusScore: Math.round(bonus),
      totalScore: total
    };
  }, [formData.suitability, formData.bonuses, formData.grades, selectedSchool]);

  const updateIdentity = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateGrades = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      grades: { ...prev.grades, [field]: value }
    }));
  };

  const updateSuitability = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      suitability: { ...prev.suitability, [field]: value }
    }));
  };

  const updateBonuses = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      bonuses: { ...prev.bonuses, [field]: value }
    }));
  };

  const updateQualitative = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      qualitative: { ...prev.qualitative, [field]: value }
    }));
  };

  const updateDecision = (decision) => {
    setFormData((prev) => ({ ...prev, decision }));
  };

  const handleClear = () => {
    if (window.confirm('האם את בטוחה שברצונך לנקות את כל הטופס?')) {
      setFormData(initialFormState);
      setDynamicFieldsData({});
      toast.success('הטופס נוקה');
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingLogo(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setLogoUrl(result.file_url);
      localStorage.setItem('admissions_logo_url', result.file_url);
      toast.success('לוגו הועלה בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהעלאת הלוגו');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleSave = async () => {
    console.log('Save button clicked');
    console.log('Current form data:', formData);

    if (!isAdmin) {
      toast.error('רק מנהלים יכולים לשמור רישומים');
      return;
    }

    if (!formData.studentName || formData.studentName.trim() === '') {
      toast.error('אנא הזיני שם תלמידה');
      return;
    }

    toast.info('שומר נתונים...');

    const dataToSave = {
      schoolId: selectedSchool?.id || '',
      studentName: formData.studentName,
      studentEmail: formData.studentEmail || '',
      prevSchool: formData.prevSchool || '',
      grades: formData.grades,
      academicNotes: formData.academicNotes || '',
      suitability: formData.suitability,
      bonuses: formData.bonuses,
      qualitative: formData.qualitative,
      certificateFiles: formData.certificateFiles?.map((f) => f.url) || [],
      totalScore,
      decision: formData.decision || 'בטיפול',
      status: formData.decision ? 'complete' : 'draft',
      schoolName: selectedSchool?.name || 'בית הספר',
      dynamicFields: dynamicFieldsData,
      emailsSent: {
        confirmation: false,
        decision: false
      }
    };

    console.log('Attempting to save:', dataToSave);
    createMutation.mutate(dataToSave);
  };

  const filteredAndSortedRegistrations = useMemo(() => {
    let filtered = registrations || [];

    if (filters.stage !== 'all') {
      filtered = filtered.filter((r) => r.applicationStage === filters.stage);
    }
    if (filters.decision !== 'all') {
      filtered = filtered.filter((r) => r.decision === filters.decision);
    }
    if (filters.scoreRange !== 'all') {
      const ranges = {
        high: [90, 100],
        good: [75, 89],
        medium: [65, 74],
        low: [0, 64]
      };
      const [min, max] = ranges[filters.scoreRange];
      filtered = filtered.filter((r) => r.totalScore >= min && r.totalScore <= max);
    }

    const sorted = [...filtered].sort((a, b) => {
      const field = sortBy.startsWith('-') ? sortBy.slice(1) : sortBy;
      const direction = sortBy.startsWith('-') ? -1 : 1;

      const aVal = a[field] || 0;
      const bVal = b[field] || 0;

      if (typeof aVal === 'string') {
        return direction * aVal.localeCompare(bVal, 'he');
      }
      return direction * (aVal - bVal);
    });

    return sorted;
  }, [registrations, filters, sortBy]);

  React.useEffect(() => {
    if (selectedSchool) {
      setSchoolLogoUrl(selectedSchool.logoUrl || '');
    } else {
      setSchoolLogoUrl('');
    }
  }, [selectedSchool]);

  const handleNetworkLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingNetworkLogo(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setNetworkLogoUrl(result.file_url);
      localStorage.setItem('admissions_network_logo_url', result.file_url);
      toast.success('לוגו רשת הועלה בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהעלאת לוגו הרשת');
    } finally {
      setIsUploadingNetworkLogo(false);
    }
  };

  if (currentUser === undefined) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center" dir="rtl">
        <p className="text-slate-600">טוען...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center" dir="rtl">
        <p className="text-slate-600">נדרשת הזדהות</p>
      </div>
    );
  }

  if (userSchools.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center" dir="rtl">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-blue-200 p-8 max-w-md">
          <div className="text-center mb-6">
            <div className="text-6xl mb-4">🏫</div>
            <h2 className="text-2xl font-black text-slate-800 mb-2">ברוכה הבאה למערכת מיטוב!</h2>
            <p className="text-slate-600">עדיין אין בתי ספר במערכת</p>
          </div>

          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
            <p className="text-sm text-slate-700 text-right">
              כדי להתחיל, צרי את בית הספר הראשון שלך:
            </p>
            <ul className="text-sm text-slate-600 text-right mt-2 space-y-1">
              <li>• הוסיפי שם מוסד</li>
              <li>• העלי לוגו</li>
              <li>• הגדירי משקולות ציונים</li>
            </ul>
          </div>

          <Link
            to={createPageUrl('SchoolSettings')}
            className="block w-full bg-gradient-to-l from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-4 rounded-xl font-bold text-center transition shadow-lg"
          >
            🚀 צרי בית ספר חדש
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admissions-container min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-3 sm:p-4 md:p-6" dir="rtl">

      {pullDistance > 0 && (
        <div className="fixed top-0 left-1/2 transform -translate-x-1/2 z-50 transition-all" style={{ top: `${pullDistance}px` }}>
          <div className={`bg-white dark:bg-slate-800 rounded-full p-3 shadow-lg ${isPulling ? 'animate-spin' : ''}`}>
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto mb-6 sm:mb-8 bg-gradient-to-l from-blue-900 via-indigo-900 to-blue-800 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 rounded-3xl shadow-2xl border-4 border-blue-400 dark:border-blue-600 p-6 sm:p-8 relative overflow-hidden" dir="rtl">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative flex items-center justify-between gap-4">
          <div className="text-right">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
              <h1 className="text-3xl md:text-5xl font-black text-white drop-shadow-lg">מערכת מיטוב</h1>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 inline-block border border-white/30">
              <p className="text-xl md:text-2xl text-white font-bold">{selectedSchool?.name || 'בית הספר'}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative group">
              <img
                src={networkLogoUrl}
                alt="לוגו רשת"
                className="h-20 md:h-28 object-contain cursor-pointer transition-transform group-hover:scale-105"
                onError={(e) => e.target.src = 'https://chabad.org/sites/all/themes/chabad2/logo.png'} />

              <label
                htmlFor="network-logo-upload"
                className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/60 rounded-2xl transition-all cursor-pointer opacity-0 group-hover:opacity-100 backdrop-blur-sm">

                <div className="flex flex-col items-center gap-1">
                  <Upload className="w-6 h-6 text-white drop-shadow-lg" />
                  <span className="text-xs text-white font-bold">לוגו רשת</span>
                </div>
              </label>
              <input
                id="network-logo-upload"
                type="file"
                accept="image/*"
                onChange={handleNetworkLogoUpload}
                disabled={isUploadingNetworkLogo}
                className="hidden" />

            </div>

            {schoolLogoUrl && (
              <div className="relative group">
                <img
                  src={schoolLogoUrl}
                  alt="לוגו בית ספר"
                  className="h-20 md:h-28 object-contain cursor-pointer"
                  onError={(e) => e.target.style.display = 'none'}
                />
                <label htmlFor="school-logo-upload" className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/60 rounded-2xl transition-all cursor-pointer opacity-0 group-hover:opacity-100">
                  <div className="flex flex-col items-center gap-1">
                    <Upload className="w-6 h-6 text-white drop-shadow-lg" />
                    <span className="text-xs text-white font-bold">לוגו ביה"ס</span>
                  </div>
                </label>
                <input
                  id="school-logo-upload"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file || !selectedSchool) return;
                    try {
                      const result = await base44.integrations.Core.UploadFile({ file });
                      await base44.entities.School.update(selectedSchool.id, { logoUrl: result.file_url });
                      setSchoolLogoUrl(result.file_url);
                      toast.success('לוגו בית ספר הועלה ונשמר');
                    } catch (error) {
                      toast.error('שגיאה בהעלאת לוגו');
                    }
                  }}
                  className="hidden"
                />
              </div>
            )}
            {!schoolLogoUrl && selectedSchool && (
              <div className="relative group">
                <div className="h-20 md:h-28 w-20 md:w-28 border-2 border-dashed border-white/30 rounded-xl flex items-center justify-center cursor-pointer hover:border-white/60 transition">
                  <Upload className="w-8 h-8 text-white/50" />
                </div>
                <label htmlFor="school-logo-upload-empty" className="absolute inset-0 flex items-center justify-center rounded-xl cursor-pointer">
                  <span className="text-xs text-white font-bold">לוגו ביה"ס</span>
                </label>
                <input
                  id="school-logo-upload-empty"
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file || !selectedSchool) return;
                    try {
                      const result = await base44.integrations.Core.UploadFile({ file });
                      await base44.entities.School.update(selectedSchool.id, { logoUrl: result.file_url });
                      setSchoolLogoUrl(result.file_url);
                      toast.success('לוגו בית ספר הועלה ונשמר');
                    } catch (error) {
                      toast.error('שגיאה בהעלאת לוגו');
                    }
                  }}
                  className="hidden"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {isAdmin &&
      <div className="max-w-7xl mx-auto mb-6 flex gap-2 sm:gap-3 flex-wrap">
          <button
          onClick={() => setShowSendModal(true)}
          className="bg-green-600 hover:bg-green-700 text-white px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold flex items-center gap-1.5 sm:gap-2 transition shadow-lg text-sm sm:text-base">

            <Mail className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="whitespace-nowrap">שלח קישור רישום</span>
          </button>
          <button
          onClick={() => {
          if (!registrations || registrations.length === 0) {
          toast.error('אין נתונים להוריד');
          return;
          }
          try {
          const headers = ['שם תלמידה', 'מייל', 'ציון', 'החלטה', 'תאריך'];
          const rows = registrations.map((r) => [
          r.studentName,
          r.studentEmail,
          r.totalScore,
          r.decision || 'בטיפול',
          new Date(r.created_date).toLocaleDateString('he-IL')]
          );

          const csvContent = [
          headers.join(','),
          ...rows.map((row) => row.map((cell) => `"${cell || ''}"`).join(','))].
          join('\n');

          const bom = '\uFEFF';
          const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8;' });
          const link = document.createElement('a');
          const url = URL.createObjectURL(blob);
          link.setAttribute('href', url);
          link.setAttribute('download', `${selectedSchool?.name || 'registrations'}.csv`);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          toast.success('הנתונים הורדו בהצלחה');
          } catch (error) {
          toast.error('שגיאה בהורדה');
          }
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold flex items-center gap-1.5 sm:gap-2 transition shadow-lg text-sm sm:text-base">

          <Download className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="whitespace-nowrap">הורדת נתונים</span>
          </button>
          <button
          onClick={async () => {
            if (!registrations || registrations.length === 0) {
              toast.error('אין נתונים להוריד');
              return;
            }
            try {
              toast.info('מייצר קובץ...');
              const response = await fetch(
                window.location.origin + '/api/exportStudentsList',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ schoolId: selectedSchool?.id })
                }
              );

              if (!response.ok) throw new Error('שגיאה בייצוא');

              const blob = await response.blob();
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `matzevet_${new Date().toISOString().split('T')[0]}.csv`;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              URL.revokeObjectURL(url);
              toast.success('מצבת התלמידים הורדה בהצלחה');
            } catch (error) {
              toast.error('שגיאה בהורדה: ' + error.message);
            }
          }}
          className="bg-amber-600 hover:bg-amber-700 text-white px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold flex items-center gap-1.5 sm:gap-2 transition shadow-lg text-sm sm:text-base">

          <FileDown className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="whitespace-nowrap">מצבת משרד החינוך</span>
          </button>
          <Link
          to={createPageUrl('ClassAssignmentsDashboard')}
          className="bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold flex items-center gap-1.5 sm:gap-2 transition shadow-lg text-sm sm:text-base inline-flex">

          <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
          <span className="whitespace-nowrap">בחירת חברות</span>
          </Link>
          </div>
          }

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 md:gap-8">
        <div className="lg:col-span-7 space-y-3 sm:space-y-4 md:space-y-6">
          <StudentIdentityForm
            data={formData}
            onChange={updateIdentity} />

          <AcademicGradesSection
            grades={formData.grades}
            notes={formData.academicNotes}
            onGradeChange={updateGrades}
            onNotesChange={(val) => setFormData((prev) => ({ ...prev, academicNotes: val }))} />

          <SuitabilityAssessment
            suitability={formData.suitability}
            bonuses={formData.bonuses}
            onSuitabilityChange={updateSuitability}
            onBonusChange={updateBonuses} />

          <QualitativeSummary
            data={formData.qualitative}
            onChange={updateQualitative} />

          <FileUploadSection
            files={formData.certificateFiles}
            onFilesChange={(files) => setFormData((prev) => ({ ...prev, certificateFiles: files }))} />

          <DynamicFieldsSection
            fields={formFields}
            values={dynamicFieldsData}
            onChange={(fieldName, value) => {
              setDynamicFieldsData((prev) => ({ ...prev, [fieldName]: value }));
            }} />

          <TagsManager
            tags={formData.tags || []}
            onTagsUpdate={(tags) => setFormData((prev) => ({ ...prev, tags }))} />

          {registrations.length > 0 &&
          <div className="space-y-3">
              <button
              onClick={() => setShowTeacherReportForm(true)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition shadow-lg text-sm sm:text-base">

                <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="whitespace-nowrap">{teacherReport ? 'עדכן דוח מחנכת' : 'הוסף דוח מחנכת'}</span>
              </button>
              {teacherReport &&
            <TeacherReportDisplay report={teacherReport} />
            }
            </div>
          }

          {formData.changeHistory && formData.changeHistory.length > 0 &&
          <ChangeHistory history={formData.changeHistory} />
          }
        </div>

        <div className="lg:col-span-5">
          <ScoreDashboard
            studentName={formData.studentName}
            totalScore={totalScore}
            academicScore={academicScore}
            suitabilityScore={suitabilityScore}
            bonusScore={bonusScore}
            passThreshold={passThreshold}
            selectedDecision={formData.decision}
            onDecisionChange={updateDecision}
            grades={formData.grades}
            suitability={formData.suitability}
            bonuses={formData.bonuses}
            onSave={handleSave}
            isSaving={createMutation.isPending}
            registration={{
              id: '',
              ...formData,
              studentPhoto: formData.studentPhoto,
              studentId: formData.studentId
            }}
            schoolName={selectedSchool?.name || 'בית הספר'}
            currentUser={currentUser}
            schoolLogo={selectedSchool?.logoUrl}
            schoolId={selectedSchool?.id}
            registrations={filteredAndSortedRegistrations}
            passThreshold={passThreshold}
            onThresholdChange={handleThresholdChange} />

        </div>
      </main>

      {showSendModal &&
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl">
            <div className="bg-green-600 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-lg">שלח קישור רישום</h3>
              <button onClick={() => setShowSendModal(false)} className="hover:opacity-70">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">בחרי דרך שליחה:</label>
                <div className="flex gap-3">
                  <label className="flex items-center gap-2 cursor-pointer p-3 border-2 rounded-lg transition" style={{borderColor: sendContactType === 'phone' ? '#22c55e' : '#e2e8f0', backgroundColor: sendContactType === 'phone' ? '#f0fdf4' : 'white'}}>
                    <input type="radio" value="phone" checked={sendContactType === 'phone'} onChange={(e) => setSendContactType(e.target.value)} className="w-4 h-4" />
                    <span className="text-sm font-bold">📱 וואצאפ</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer p-3 border-2 rounded-lg transition" style={{borderColor: sendContactType === 'email' ? '#22c55e' : '#e2e8f0', backgroundColor: sendContactType === 'email' ? '#f0fdf4' : 'white'}}>
                    <input type="radio" value="email" checked={sendContactType === 'email'} onChange={(e) => setSendContactType(e.target.value)} className="w-4 h-4" />
                    <span className="text-sm font-bold">📧 מייל</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  {sendContactType === 'phone' ? 'מספר טלפון:' : 'כתובת דוא"ל:'}
                </label>
                <input
                  type={sendContactType === 'email' ? 'email' : 'tel'}
                  value={sendContact}
                  onChange={(e) => setSendContact(e.target.value)}
                  placeholder={sendContactType === 'email' ? 'example@email.com' : '05X-XXXXXXX'}
                  className="w-full border-2 border-slate-200 rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-green-600"
                />
              </div>
              <div className="flex gap-2 justify-end pt-4">
                <button
                  onClick={() => {
                    setShowSendModal(false);
                    setSendContact('');
                  }}
                  className="px-4 py-2 border-2 border-slate-300 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
                  ביטול
                </button>
                <button
                  onClick={async () => {
                    if (!sendContact.trim()) {
                      toast.error('אנא הזיני פרטי יצירת קשר');
                      return;
                    }

                    try {
                      if (sendContactType === 'email') {
                        toast.info('מזמין הורה למערכת...');
                        await base44.users.inviteUser(sendContact, 'user');

                        toast.info('שולח קישור...');
                        const appUrl = process.env.REACT_APP_BASE_URL || window.location.origin;
                        await base44.functions.invoke('sendFormLinkToParent', {
                          parentEmail: sendContact,
                          parentName: 'הורה יקר/ה',
                          schoolName: selectedSchool?.name || 'בית הספר',
                          schoolId: selectedSchool?.id,
                          appUrl: appUrl
                        });
                        toast.success('הזמנה וקישור נשלחו בהצלחה למייל');
                      } else {
                        let cleanPhone = sendContact.replace(/\D/g, '');
                        if (cleanPhone.startsWith('0')) {
                          cleanPhone = '972' + cleanPhone.substring(1);
                        } else if (!cleanPhone.startsWith('972')) {
                          cleanPhone = '972' + cleanPhone;
                        }

                        if (!cleanPhone.match(/^972[0-9]{9}$/)) {
                          toast.error('פורמט טלפון לא תקין');
                          return;
                        }

                        const appUrl = window.location.origin;
                        const formLink = `${appUrl}/#/ApplicationForm${selectedSchool?.id ? `?ref=${selectedSchool.id}` : ''}`;
                        const message = `שלום,\n\nאתם מוזמנים למלא טופס רישום לבית הספר ${selectedSchool?.name || 'שלנו'}.\n\nלחצו על הקישור למילוי הטופס:\n${formLink}`;
                        const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

                        const modal = document.createElement('div');
                        modal.innerHTML = `
                          <div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:white;padding:30px;border-radius:15px;box-shadow:0 10px 40px rgba(0,0,0,0.3);z-index:99999;text-align:center;font-family:Arial,sans-serif;">
                            <h3 style="margin:0 0 15px 0;font-size:18px;font-weight:bold;">📱 שלח דרך WhatsApp</h3>
                            <p style="margin:0 0 20px 0;color:#666;font-size:14px;">מספר: <strong>${cleanPhone}</strong></p>
                            <a href="${waLink}" target="_blank" style="display:inline-block;background:#25D366;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:bold;margin-bottom:10px;">לחץ כאן לשליחה ✓</a>
                            <br><button onclick="this.parentElement.parentElement.remove()" style="margin-top:10px;background:#ddd;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-weight:bold;">סגור</button>
                          </div>
                          <div style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99998;" onclick="this.nextElementSibling.remove();this.remove();"></div>
                        `;
                        document.body.appendChild(modal);
                      }
                      setShowSendModal(false);
                      setSendContact('');
                    } catch (error) {
                      toast.error('שגיאה: ' + error.message);
                    }
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700">
                  שלח
                </button>
              </div>
            </div>
          </div>
        </div>
      }

      {showSettings &&
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-3 sm:p-4">
           <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
             <div className="bg-blue-900 p-4 text-white flex justify-between items-center sticky top-0">
               <h3 className="font-bold text-base sm:text-lg">הגדרות מוסד</h3>
               <button onClick={() => setShowSettings(false)} className="hover:opacity-70 min-h-[44px] min-w-[44px] flex items-center justify-center">
                 <Settings className="w-5 h-5" />
               </button>
             </div>
             <div className="p-4 sm:p-6 space-y-4">
               <div>
                 <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-2">שם המוסד</label>
                 <input
                 type="text"
                 value={tempSchoolName || selectedSchool?.name || ''}
                 onChange={(e) => setTempSchoolName(e.target.value)}
                 className="w-full border-2 border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
                 placeholder="הזיני שם מוסד" />
               </div>
               <div>
                 <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-2">URL לוגו</label>
                 <input
                 type="url"
                 value={tempLogoUrl || logoUrl}
                 onChange={(e) => setTempLogoUrl(e.target.value)}
                 className="w-full border-2 border-slate-200 rounded-lg px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
                 placeholder="https://example.com/logo.png" />
                 {(tempLogoUrl || logoUrl) &&
               <img
                 src={tempLogoUrl || logoUrl}
                 alt="preview"
                 className="h-12 mt-3 object-contain"
                 onError={(e) => e.target.style.display = 'none'} />
               }
               </div>
               <div className="flex gap-2 justify-end pt-4 border-t">
                 <button
                 onClick={() => setShowSettings(false)}
                 className="px-4 py-2.5 min-h-[44px] border-2 border-slate-300 rounded-lg font-bold text-slate-700 hover:bg-slate-50 text-sm sm:text-base">
                   ביטול
                 </button>
                 <button
                 onClick={() => {
                   if (tempLogoUrl) {
                     setLogoUrl(tempLogoUrl);
                     localStorage.setItem('admissions_logo_url', tempLogoUrl);
                   }
                   setShowSettings(false);
                   toast.success('הגדרות נשמרו');
                 }}
                 className="px-4 py-2.5 min-h-[44px] bg-blue-900 text-white rounded-lg font-bold hover:bg-black text-sm sm:text-base">
                   שמור
                 </button>
               </div>
             </div>
           </div>
         </div>
      }

      {showTeacherReportForm && registrations.length > 0 &&
      <TeacherReportForm
        registration={registrations[0]}
        schoolId={selectedSchool?.id}
        onClose={() => setShowTeacherReportForm(false)} />

      }

      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { background: white; padding: 0; }
        }
      `}</style>
    </div>);

}