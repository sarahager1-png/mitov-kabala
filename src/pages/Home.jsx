import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { LogOut, LayoutDashboard, FileText, Shield } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();

  const { data: currentUser, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try { return await base44.auth.me(); }
      catch { return null; }
    }
  });

  const isAdmin = currentUser?.role === 'admin';

  useEffect(() => {
    if (currentUser && isAdmin) {
      navigate(createPageUrl('AdminDashboard'), { replace: true });
    }
  }, [currentUser, isAdmin, navigate]);

  return (
    <div className="min-h-screen bg-[#07091f] flex flex-col items-center justify-center p-4 overflow-hidden" dir="rtl">

      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-blue-700/20 blur-[120px] animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-700/15 blur-[100px] animate-pulse" style={{animationDelay:'1.5s'}} />
        <div className="absolute inset-0"
          style={{backgroundImage:'linear-gradient(rgba(255,255,255,.014) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.014) 1px,transparent 1px)',backgroundSize:'52px 52px'}} />
      </div>

      {/* ב"ה */}
      <p className="fixed top-4 right-6 text-white/20 text-xs font-bold z-10">ב"ה</p>

      {/* Main card */}
      <div className="relative z-10 w-full max-w-md">

        {/* Logo + school name */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-5">
            <img
              src="/logo-chabad.png"
              alt="לוגו רשת"
              className="h-14 brightness-0 invert opacity-80"
              onError={(e) => e.target.style.display = 'none'}
            />
          </div>
          <h1 className="text-3xl font-black text-white mb-1 leading-tight">
            בית חיה מושקא
          </h1>
          <p className="text-blue-300/70 text-sm font-semibold">
            רשת אהלי יוסף יצחק · מערכת קבלה
          </p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl shadow-black/50">

          {/* Color strip */}
          <div className="h-1.5 bg-gradient-to-l from-blue-500 via-indigo-500 to-violet-500" />

          <div className="p-8 space-y-4">

            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-8 h-8 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
              </div>

            ) : currentUser && !isAdmin ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-3xl">👤</span>
                </div>
                <div>
                  <p className="text-white font-bold text-lg">שלום, {currentUser.full_name}</p>
                  <p className="text-white/40 text-sm mt-1">אין לך הרשאות ניהול</p>
                </div>
                <button
                  onClick={() => base44.auth.logout()}
                  className="flex items-center gap-2 mx-auto text-white/60 hover:text-white text-sm transition font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  התנתקות
                </button>
              </div>

            ) : (
              <>
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500/30 to-violet-500/30 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/10">
                    <Shield className="w-8 h-8 text-indigo-300" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-1">כניסה להנהלה</h2>
                  <p className="text-white/40 text-sm">מנהלי בית הספר ועובדי המינהל</p>
                </div>

                <button
                  onClick={() => base44.auth.redirectToLogin()}
                  className="w-full bg-gradient-to-l from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white py-3.5 rounded-xl font-bold text-base transition-all duration-200 shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2"
                >
                  <LayoutDashboard className="w-5 h-5" />
                  כניסה למערכת
                </button>

                <div className="flex items-center gap-3 my-2">
                  <div className="flex-1 h-px bg-white/10" />
                  <span className="text-white/25 text-xs font-bold">או</span>
                  <div className="flex-1 h-px bg-white/10" />
                </div>

                <Link
                  to={createPageUrl('ApplicationForm')}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-white/80 hover:text-white py-3.5 rounded-xl font-bold text-base transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <FileText className="w-5 h-5" />
                  טופס רישום להורים
                </Link>
              </>
            )}

          </div>
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          קבלת תלמידות · שנה"ל תשפ"ו
        </p>
      </div>

    </div>
  );
}
