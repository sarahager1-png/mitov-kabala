import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BarChart3, Users, BookOpen, Settings, FileText, Calendar, TrendingUp, X, Upload, FolderOpen, User, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [selectedStage, setSelectedStage] = useState(null);
  const [networkLogoUrl, setNetworkLogoUrl] = useState(() => localStorage.getItem('dashboard_network_logo_url') || 'https://chabad.org/sites/all/themes/chabad2/logo.png');
  const [isUploadingNetworkLogo, setIsUploadingNetworkLogo] = useState(false);
  const [schoolLogoUrl, setSchoolLogoUrl] = useState('');
  const [schoolName, setSchoolName] = useState('בית הספר שלי');
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [touchStart, setTouchStart] = useState(0);

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  // Fetch schools
  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  const selectedSchool = schools.length > 0 ? schools[0] : null;

  // Update school logo and name when school changes
  React.useEffect(() => {
    if (selectedSchool) {
      setSchoolLogoUrl(selectedSchool.logoUrl || '');
      setSchoolName(selectedSchool.name || 'בית הספר שלי');
    }
  }, [selectedSchool]);

  // Fetch registrations
  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      return await base44.entities.Registration.filter(
        { schoolId: selectedSchool.id },
        '-created_date'
      );
    },
    enabled: !!selectedSchool?.id
  });

  // Stats
  const totalApplications = registrations.length;
  const acceptedCount = registrations.filter((r) => r.decision === 'התקבלה').length;
  const pendingCount = registrations.filter((r) => r.decision === 'בטיפול' || !r.decision).length;
  const recentApplications = registrations.slice(0, 5);

  // Pull-to-refresh handlers - MUST be before any conditionals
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
      queryClient.invalidateQueries({ queryKey: ['schools'] });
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
    const container = document.querySelector('.dashboard-container');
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

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (currentUser === undefined) return; // Still loading
    if (!currentUser) {
      base44.auth.redirectToLogin();
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <p className="text-slate-600">טוען...</p>
        </div>
      </div>
    );
  }

  if (currentUser?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <p className="text-slate-600">דף זה זמין למנהלים בלבד</p>
        </div>
      </div>
    );
  }

  const handleNetworkLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingNetworkLogo(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      setNetworkLogoUrl(result.file_url);
      localStorage.setItem('dashboard_network_logo_url', result.file_url);
      toast.success('לוגו רשת הועלה בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהעלאת לוגו הרשת');
    } finally {
      setIsUploadingNetworkLogo(false);
    }
  };

  const modules = [
  {
    title: 'ראיונות וקבלה',
    description: 'ניהול תהליך הקבלה ודירוג המועמדות',
    icon: FileText,
    link: 'Admissions',
    color: 'from-blue-500 to-blue-600'
  },
  {
    title: 'קביעת ראיונות',
    description: 'קביעת מועדי ראיונות',
    icon: Calendar,
    link: 'InterviewManagement',
    color: 'from-purple-500 to-purple-600'
  },
  {
    title: 'בנאי כיתות',
    description: 'שיבוץ אוטומטי של תלמידות לכיתות',
    icon: Users,
    link: 'ClassBuilder',
    color: 'from-green-500 to-green-600'
  },
  {
    title: 'מעקב התקדמות',
    description: 'ניטור ביצוע אקדמי והנהגה של תלמידות',
    icon: TrendingUp,
    link: 'StudentProgressTracking',
    color: 'from-indigo-500 to-indigo-600'
  },
  {
    title: 'דוחות וסטטיסטיקות',
    description: 'ניתוח נתונים של תהליך הקבלות',
    icon: BarChart3,
    link: 'AdmissionsReport',
    color: 'from-rose-500 to-rose-600'
  },
  {
    title: 'הגדרות מוסד',
    description: 'ניהול פרטי המוסד, משקולות ותבניות',
    icon: Settings,
    link: 'SchoolSettings',
    color: 'from-slate-500 to-slate-600'
  }];


  return (
    <div className="dashboard-container min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4 md:p-8" dir="rtl">
      {/* Pull-to-refresh indicator */}
      {pullDistance > 0 && (
        <div className="fixed top-0 left-1/2 transform -translate-x-1/2 z-50 transition-all" style={{ top: `${pullDistance}px` }}>
          <div className={`bg-white dark:bg-slate-800 rounded-full p-3 shadow-lg ${isPulling ? 'animate-spin' : ''}`}>
            <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
        </div>
      )}
      
      <div className="max-w-7xl mx-auto">
        {/* Welcome Header */}
        <header className="mb-8 bg-gradient-to-br from-blue-900 via-indigo-900 to-blue-800 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 rounded-2xl shadow-2xl p-6 md:p-8 overflow-hidden relative border-4 border-blue-400 dark:border-blue-600">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          </div>
          <div className="relative flex items-center justify-between">
            <div className="text-right">
              <p className="text-sm text-blue-100 mb-2">שלום, {currentUser?.full_name || 'מנהלת'} 👋</p>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                <h1 className="text-4xl font-black text-white drop-shadow-lg">מערכת מיטוב</h1>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 inline-block border border-white/30">
                <p className="text-xl text-white font-bold">{schoolName}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {/* Network Logo */}
              <div className="relative group">
                <img
                  src={networkLogoUrl}
                  alt="לוגו רשת"
                  className="h-24 object-contain cursor-pointer"
                  onError={(e) => e.target.src = 'https://chabad.org/sites/all/themes/chabad2/logo.png'}
                />
                <label htmlFor="network-logo-upload" className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 rounded-xl transition cursor-pointer opacity-0 group-hover:opacity-100">
                  <div className="flex flex-col items-center">
                    <Upload className="w-6 h-6 text-white" />
                    <span className="text-xs text-white font-bold mt-1">לוגו רשת</span>
                  </div>
                </label>
                <input
                  id="network-logo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleNetworkLogoUpload}
                  disabled={isUploadingNetworkLogo}
                  className="hidden"
                />
              </div>

              {/* School Logo */}
              {schoolLogoUrl && (
                <div className="relative group">
                  <img
                    src={schoolLogoUrl}
                    alt="לוגו בית ספר"
                    className="h-24 object-contain cursor-pointer"
                    onError={(e) => e.target.style.display = 'none'}
                  />
                  <label htmlFor="school-logo-upload" className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 rounded-xl transition cursor-pointer opacity-0 group-hover:opacity-100">
                    <div className="flex flex-col items-center">
                      <Upload className="w-6 h-6 text-white" />
                      <span className="text-xs text-white font-bold mt-1">לוגו ביה"ס</span>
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
                        toast.success('לוגו בית ספר הועלה בהצלחה');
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
                  <div className="h-24 w-24 border-2 border-dashed border-white/30 rounded-xl flex items-center justify-center cursor-pointer hover:border-white/60 transition">
                    <Upload className="w-8 h-8 text-white/50" />
                  </div>
                  <label htmlFor="school-logo-upload-empty" className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 rounded-xl transition cursor-pointer">
                    <div className="flex flex-col items-center">
                      <Upload className="w-6 h-6 text-white" />
                      <span className="text-xs text-white font-bold mt-1">לוגו ביה"ס</span>
                    </div>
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
                        toast.success('לוגו בית ספר הועלה בהצלחה');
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
        </header>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">סה"כ מועמדות</p>
                <p className="text-3xl font-bold text-slate-800 dark:text-white mt-1">{totalApplications}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
                <Users className="w-7 h-7 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">התקבלו</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">{acceptedCount}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/30 p-3 rounded-lg">
                <FileText className="w-7 h-7 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">בהמתנה</p>
                <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{pendingCount}</p>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/30 p-3 rounded-lg">
                <Calendar className="w-7 h-7 text-amber-600 dark:text-amber-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Applications */}
        <div className="mb-6 bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              מועמדות אחרונות
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  if (!registrations || registrations.length === 0) {
                    toast.error('אין נתונים להוריד');
                    return;
                  }
                  try {
                    const headers = ['שם תלמידה', 'מייל', 'ציון', 'החלטה', 'תאריך'];
                    const rows = registrations.map(r => [
                      r.studentName,
                      r.studentEmail,
                      r.totalScore,
                      r.decision || 'בטיפול',
                      new Date(r.created_date).toLocaleDateString('he-IL')
                    ]);
                    
                    const csvContent = [
                      headers.join(','),
                      ...rows.map(row => row.map(cell => `"${cell || ''}"`).join(','))
                    ].join('\n');
                    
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
                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-bold flex items-center gap-2 transition text-sm"
              >
                <Download className="w-4 h-4" />
                הורדה
              </button>
              <Link to={createPageUrl('Admissions')} className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                צפי בכל →
              </Link>
            </div>
          </div>
          {recentApplications.length === 0 ? (
            <p className="text-slate-400 dark:text-slate-500 text-center py-8 text-sm">אין רישומים עדיין</p>
          ) : (
            <div className="space-y-2">
              {recentApplications.map((reg) => (
                <Link
                  key={reg.id}
                  to={createPageUrl('Admissions')}
                  className="flex items-center justify-between bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg p-3 transition border border-slate-100 dark:border-slate-600"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-blue-50 dark:bg-blue-900/30 p-2 rounded-lg">
                      <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white text-sm">{reg.studentName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{reg.studentEmail}</p>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-slate-800 dark:text-white text-base">{reg.totalScore || 0}</p>
                    <p className={`text-xs font-semibold ${
                      reg.decision === 'התקבלה' ? 'text-green-600' :
                      reg.decision === 'לא התקבלה' ? 'text-red-600' :
                      reg.decision === 'על תנאי' ? 'text-amber-600' :
                      'text-slate-400'
                    }`}>
                      {reg.decision || 'בטיפול'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">

          {modules.map((module) => {
            const Icon = module.icon;
            return (
              <Link
                key={module.link}
                to={createPageUrl(module.link)}
                className="group"
              >
                <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden hover:shadow-lg transition-all h-full border border-slate-200 dark:border-slate-700">
                  <div className={`bg-gradient-to-r ${module.color} dark:opacity-90 p-4 flex items-center gap-3`}>
                    <div className="bg-white/20 p-2 rounded-lg">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-bold text-white text-base">{module.title}</h3>
                  </div>
                  <div className="p-4">
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{module.description}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>


        </div>
      </div>
    );
}