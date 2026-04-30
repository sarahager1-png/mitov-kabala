import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Menu, X, Home, ClipboardCheck, Settings as SettingsIcon, HelpCircle, ArrowLeft } from 'lucide-react';
import NotificationsPanel from '@/components/admissions/NotificationsPanel';
import { motion, AnimatePresence } from 'framer-motion';

export default function Layout({ children, currentPageName }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const isAdmin = currentUser?.role === 'admin';

  // Public pages that don't need layout
  const publicPages = ['Home', 'ApplicationForm', 'TeacherReportPublic'];
  const isPublicPage = publicPages.includes(currentPageName);

  // Child routes that need back button
  const childRoutes = ['InterviewSession', 'InterviewManagement', 'ClassBuilder', 'StudentProgressTracking'];
  const isChildRoute = childRoutes.includes(currentPageName);

  // Prevent rubber-banding
  useEffect(() => {
    document.body.style.overscrollBehavior = 'none';
    return () => {
      document.body.style.overscrollBehavior = 'auto';
    };
  }, []);

  if (isPublicPage) {
    return <div dir="rtl">{children}</div>;
  }

  return (
    <div dir="rtl" style={{ 
      fontFamily: "'Assistant', 'Heebo', 'Rubik', 'Noto Sans Hebrew', sans-serif",
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)'
    }} className="dark:bg-slate-900 min-h-screen">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Assistant:wght@200;300;400;500;600;700;800&family=Heebo:wght@100;200;300;400;500;600;700;800;900&display=swap');
        * {
          font-family: 'Assistant', 'Heebo', 'Rubik', 'Noto Sans Hebrew', sans-serif !important;
        }
        button, .icon-wrapper, [role="button"] {
          user-select: none;
          -webkit-user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        button, a, [role="button"] {
          min-width: 44px;
          min-height: 44px;
        }
      `}</style>
      {/* Navigation */}
      <nav className="bg-gradient-to-l from-blue-900 via-indigo-900 to-blue-800 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 shadow-2xl sticky top-0 z-40 border-b-4 border-blue-400 dark:border-blue-600">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          {/* Logo Section / Back Button */}
          <div className="flex items-center gap-3">
            {isChildRoute ? (
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/20 hover:bg-white/20 transition min-h-[44px]"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
                <span className="text-white font-bold text-sm">חזרה</span>
              </button>
            ) : (
              <div className="hidden md:flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-lg border border-white/20">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-white font-black text-sm">מערכת מיטוב</span>
              </div>
            )}
          </div>

          {/* Desktop Links - Hide on mobile, show fixed bottom nav instead */}
          <div className="hidden lg:flex items-center gap-2 lg:gap-3">
            <Link 
              to={createPageUrl('AdminDashboard')}
              className="group relative px-4 py-2 rounded-xl font-bold text-white text-sm lg:text-base hover:bg-white/20 transition-all duration-300 flex items-center gap-2 backdrop-blur-sm border border-transparent hover:border-white/30"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">🏠</span>
              <span>דשבורד</span>
            </Link>
            <Link 
              to={createPageUrl('ApplicationForm')}
              className="group relative px-4 py-2 rounded-xl font-bold text-white text-sm lg:text-base hover:bg-green-500/30 transition-all duration-300 flex items-center gap-2 backdrop-blur-sm border border-transparent hover:border-green-300/50"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">📝</span>
              <span>טופס רישום</span>
            </Link>
            <Link 
              to={createPageUrl('Admissions')}
              className="group relative px-4 py-2 rounded-xl font-bold text-white text-sm lg:text-base hover:bg-white/20 transition-all duration-300 flex items-center gap-2 backdrop-blur-sm border border-transparent hover:border-white/30"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">💼</span>
              <span>קבלה</span>
            </Link>
            <Link 
              to={createPageUrl('SchoolSettings')}
              className="group relative px-4 py-2 rounded-xl font-bold text-white text-sm lg:text-base hover:bg-purple-500/30 transition-all duration-300 flex items-center gap-2 backdrop-blur-sm border border-transparent hover:border-purple-300/50"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">⚙️</span>
              <span>הגדרות</span>
            </Link>
            <Link 
              to={createPageUrl('UserGuide')}
              className="group relative px-4 py-2 rounded-xl font-bold text-white text-sm lg:text-base hover:bg-yellow-500/30 transition-all duration-300 flex items-center gap-2 backdrop-blur-sm border border-transparent hover:border-yellow-300/50"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">📚</span>
              <span>מדריך</span>
            </Link>
            <Link 
              to={createPageUrl('InvitationManager')}
              className="group relative px-4 py-2 rounded-xl font-bold text-white text-sm lg:text-base hover:bg-blue-400/30 transition-all duration-300 flex items-center gap-2 backdrop-blur-sm border border-transparent hover:border-blue-300/50"
            >
              <span className="text-xl group-hover:scale-110 transition-transform">📧</span>
              <span>זימונים</span>
            </Link>
            </div>

          {/* Mobile Menu Button - Hidden, using bottom nav instead */}

          {/* Right Side */}
          <div className="flex items-center gap-2 lg:gap-3">
            <NotificationsPanel />
            <button
              onClick={() => base44.auth.logout()}
              className="px-3 sm:px-4 py-2 rounded-lg bg-white/10 hover:bg-red-500/30 border border-white/20 hover:border-red-300/50 text-white font-bold text-xs sm:text-sm transition-all duration-300 backdrop-blur-sm flex items-center gap-2"
            >
              <span className="hidden sm:inline">התנתקות</span>
              <span>🚪</span>
            </button>
          </div>
        </div>

        {/* Mobile Menu - Removed in favor of bottom tab bar */}
        {false && menuOpen && (
          <div className="md:hidden bg-gradient-to-b from-blue-800 to-indigo-900 border-t border-white/10 p-3 space-y-2 backdrop-blur-lg">
            <Link 
              to={createPageUrl('AdminDashboard')}
              className="block px-4 py-3 text-white font-bold text-sm hover:bg-white/20 rounded-lg transition-all border border-transparent hover:border-white/30 flex items-center gap-3"
              onClick={() => setMenuOpen(false)}
            >
              <span className="text-xl">🏠</span>
              <span>דשבורד</span>
            </Link>
            <Link 
              to={createPageUrl('ApplicationForm')}
              className="block px-4 py-3 text-white font-bold text-sm hover:bg-green-500/30 rounded-lg transition-all border border-transparent hover:border-green-300/50 flex items-center gap-3"
              onClick={() => setMenuOpen(false)}
            >
              <span className="text-xl">📝</span>
              <span>טופס רישום</span>
            </Link>
            <Link 
              to={createPageUrl('Admissions')}
              className="block px-4 py-3 text-white font-bold text-sm hover:bg-white/20 rounded-lg transition-all border border-transparent hover:border-white/30 flex items-center gap-3"
              onClick={() => setMenuOpen(false)}
            >
              <span className="text-xl">💼</span>
              <span>קבלה</span>
            </Link>
            <Link 
              to={createPageUrl('SchoolSettings')}
              className="block px-4 py-3 text-white font-bold text-sm hover:bg-purple-500/30 rounded-lg transition-all border border-transparent hover:border-purple-300/50 flex items-center gap-3"
              onClick={() => setMenuOpen(false)}
            >
              <span className="text-xl">⚙️</span>
              <span>הגדרות</span>
            </Link>
            <Link 
              to={createPageUrl('UserGuide')}
              className="block px-4 py-3 text-white font-bold text-sm hover:bg-yellow-500/30 rounded-lg transition-all border border-transparent hover:border-yellow-300/50 flex items-center gap-3"
              onClick={() => setMenuOpen(false)}
            >
              <span className="text-xl">📚</span>
              <span>מדריך</span>
            </Link>
            </div>
            )}
            </nav>

      {/* Content with animation */}
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="pb-20 lg:pb-0"
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {/* Mobile Bottom Tab Bar - Fixed at bottom */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-gradient-to-t from-blue-900 via-indigo-900 to-blue-800 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 border-t-2 border-blue-400 dark:border-blue-600 z-40 safe-area-inset-bottom">
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          <Link
            to={createPageUrl('AdminDashboard')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition min-h-[44px] ${
              currentPageName === 'AdminDashboard'
                ? 'bg-white/20 text-white'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <Home className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">דשבורד</span>
          </Link>
          <Link
            to={createPageUrl('Admissions')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition min-h-[44px] ${
              currentPageName === 'Admissions'
                ? 'bg-white/20 text-white'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <ClipboardCheck className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">קבלה</span>
          </Link>
          <Link
            to={createPageUrl('SchoolSettings')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition min-h-[44px] ${
              currentPageName === 'SchoolSettings'
                ? 'bg-white/20 text-white'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <SettingsIcon className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">הגדרות</span>
          </Link>
          <Link
            to={createPageUrl('UserGuide')}
            className={`flex flex-col items-center justify-center py-2 px-1 rounded-lg transition min-h-[44px] ${
              currentPageName === 'UserGuide'
                ? 'bg-white/20 text-white'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <HelpCircle className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">עזרה</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}