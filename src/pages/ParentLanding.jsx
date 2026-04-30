import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Heart, Users, BookOpen, Star, CheckCircle2 } from 'lucide-react';
import { createPageUrl } from '@/utils';

export default function ParentLanding() {
  const navigate = useNavigate();
  const [selectedSchool, setSelectedSchool] = useState(null);
  const urlParams = new URLSearchParams(window.location.search);
  const schoolId = urlParams.get('schoolId');

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  useEffect(() => {
    if (schoolId) {
      const school = schools.find(s => s.id === schoolId);
      if (school) setSelectedSchool(school);
    } else if (schools.length > 0) {
      setSelectedSchool(schools[0]);
    }
  }, [schools, schoolId]);

  if (!selectedSchool) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <div className="text-xl font-bold text-slate-700 mb-4">טוען...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50" dir="rtl">
      {/* Header */}
      <header className="bg-gradient-to-l from-blue-900 via-indigo-900 to-blue-800 text-white shadow-2xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {selectedSchool.logoUrl && (
              <img 
                src={selectedSchool.logoUrl} 
                alt="לוגו" 
                className="h-16 object-contain"
                onError={(e) => e.target.style.display = 'none'}
              />
            )}
            <div>
              <h1 className="text-3xl sm:text-4xl font-black">{selectedSchool.name}</h1>
              <p className="text-blue-100 text-sm sm:text-base">הזמנה להגשת בקשת קבלה</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        {/* Hero Section */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-t-8 border-blue-900 mb-12">
          <div className="relative bg-gradient-to-l from-blue-900 via-indigo-900 to-blue-800 text-white p-8 sm:p-12 text-center">
            <div className="mb-6">
              <Heart className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-4 animate-pulse" />
              <h2 className="text-3xl sm:text-5xl font-black mb-4">בואי להצטרף אלינו!</h2>
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                אנו מזמינים אתכן להגיש בקשת קבלה לבית הספר שלנו.
                <br />
                תהליך הקבלה פתוח ואנו מחכים לחוקים החדשות שלנו.
              </p>
            </div>

            <button
              onClick={() => navigate(createPageUrl('ApplicationForm') + (schoolId ? `?ref=${schoolId}` : ''))}
              className="inline-block bg-white text-blue-900 font-bold py-4 px-8 sm:px-12 rounded-2xl text-lg sm:text-xl hover:bg-blue-50 transition transform hover:scale-105 shadow-xl"
            >
              ➡️ מעבר לטופס הרישום
            </button>
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-6 border-r-4 border-green-500">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">טופס קל וברור</h3>
                <p className="text-slate-600 text-sm">טופס רישום פשוט וברור לשדה הנדרשים בלבד</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-r-4 border-blue-500">
            <div className="flex items-start gap-4">
              <BookOpen className="w-8 h-8 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">מסמכים דיגיטליים</h3>
                <p className="text-slate-600 text-sm">העלאת מסמכים בצורה בטוחה ודיגיטלית</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-r-4 border-purple-500">
            <div className="flex items-start gap-4">
              <Users className="w-8 h-8 text-purple-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">תהליך שקוף</h3>
                <p className="text-slate-600 text-sm">עקבו אחר הבקשה שלכן בכל שלב</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6 border-r-4 border-pink-500">
            <div className="flex items-start gap-4">
              <Star className="w-8 h-8 text-pink-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="font-bold text-lg text-slate-900 mb-2">תמיכה ממשימה</h3>
                <p className="text-slate-600 text-sm">צוות הקבלה שלנו כאן כדי לעזור</p>
              </div>
            </div>
          </div>
        </div>

        {/* School Info */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl shadow-lg p-8 mb-12 border-2 border-blue-200">
          <h3 className="text-2xl font-bold text-slate-900 mb-6">📋 על בית הספר</h3>
          
          {selectedSchool.email && (
            <div className="mb-4 flex items-center gap-3">
              <span className="font-bold text-slate-700">📧 דוא"ל:</span>
              <a href={`mailto:${selectedSchool.email}`} className="text-blue-600 hover:text-blue-800 font-medium">
                {selectedSchool.email}
              </a>
            </div>
          )}

          {selectedSchool.phone && (
            <div className="mb-4 flex items-center gap-3">
              <span className="font-bold text-slate-700">📞 טלפון:</span>
              <a href={`tel:${selectedSchool.phone}`} className="text-blue-600 hover:text-blue-800 font-medium">
                {selectedSchool.phone}
              </a>
            </div>
          )}

          {selectedSchool.address && (
            <div className="mb-4 flex items-start gap-3">
              <span className="font-bold text-slate-700 mt-1">📍 כתובת:</span>
              <div className="text-slate-700">
                {selectedSchool.address}
                {selectedSchool.city && <div className="text-sm text-slate-600">{selectedSchool.city}</div>}
              </div>
            </div>
          )}

          {selectedSchool.principal && (
            <div className="mt-6 pt-6 border-t border-blue-300">
              <p className="text-slate-700">
                <span className="font-bold">מנהלת בית הספר:</span> {selectedSchool.principal}
              </p>
            </div>
          )}
        </div>

        {/* CTA Button */}
        <div className="text-center bg-white rounded-2xl shadow-xl p-8 border-t-4 border-green-500">
          <h3 className="text-2xl font-bold text-slate-900 mb-4">מוכנות להגיש בקשה?</h3>
          <p className="text-slate-600 mb-6 text-lg">כל שצריך זה כמה דקות כדי להתחיל</p>
          <button
            onClick={() => navigate(createPageUrl('ApplicationForm') + (schoolId ? `?ref=${schoolId}` : ''))}
            className="inline-block bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold py-4 px-12 rounded-xl text-lg hover:from-green-700 hover:to-emerald-700 transition transform hover:scale-105 shadow-lg"
          >
            התחילי עכשיו ➡️
          </button>
          <p className="text-slate-500 text-sm mt-6">לשאלות נוספות, צרו איתנו קשר</p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 mt-16 py-8 border-t-2 border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm">
          <p>© {new Date().getFullYear()} {selectedSchool.name}. כל הזכויות שמורות</p>
        </div>
      </footer>
    </div>
  );
}