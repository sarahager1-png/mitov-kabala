import React, { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Users, FileText, Bell, CheckCircle2, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AdminHelpCard() {
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const sections = [
    {
      id: 'registration',
      title: '📝 ניהול מועמדות',
      icon: FileText,
      content: [
        'הזיני את פרטי התלמידה והמוסד הקודם',
        'דרג את הציונים האקדמיים (מ-0-100)',
        'הערך את מדדי ההתאמה ובונוסים',
        'הזן רשימות חוזקות וקשיים',
        'שמור את הרישום כדי ליצור רשומה במערכת'
      ]
    },
    {
      id: 'scoring',
      title: '📊 מערכת הציונים',
      icon: CheckCircle2,
      content: [
        'ציונים אקדמיים: 0-20 נקודות (ממוצע 4 מקצועות)',
        'מדדי התאמה: 0-80 נקודות (8 קריטריונים)',
        'בונוסים: 0-30 נקודות (חב"ד, עיר, ארגון)',
        'סה"כ: 0-100 נקודות',
        'סף ברירת מחדל: 65 נקודות (עדכן בהגדרות)'
      ]
    },
    {
      id: 'notifications',
      title: '🔔 מערכת התראות',
      icon: Bell,
      content: [
        'התראה עם כל מועמדות חדשה',
        'התראה כשמועמדת עוברת סף קבלה',
        'התראה כשנדרש בירור נוסף (על תנאי)',
        'התראה עם החלטה סופית (התקבלה/נדחתה)',
        'בדוק את פעמון ההתראות בפינה הימנית'
      ]
    },
    {
      id: 'communication',
      title: '📧 שליחת הודעות',
      icon: Mail,
      content: [
        'שלח קישור טופס רישום להורים (WhatsApp/דוא"ל)',
        'שלח מייל החלטה (התקבלה/נדחתה)',
        'שלח קישור בחירת חברות (לתלמידות שהתקבלו)',
        'שלח תקנון וטופס התחייבות',
        'כל המיילים מכילים תאריכים ופרטי קשר'
      ]
    },
    {
      id: 'history',
      title: '📚 מאגר נתונים',
      icon: Users,
      content: [
        'צפה בהיסטוריה מלאה של כל המועמדות',
        'סנן לפי שלב קבלה, החלטה וטווח ציונים',
        'הוריד דוח CSV של כל הנתונים',
        'צפה בשינויים שבוצעו על כל רישום',
        'עדכן את סף הקבלה בחלון הגדרות'
      ]
    }
  ];

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200 overflow-hidden shadow-lg" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-2">
          <HelpCircle className="w-6 h-6 sm:w-7 sm:h-7" />
          <h2 className="font-black text-lg sm:text-2xl">מדריך למנהלת</h2>
        </div>
        <p className="text-blue-100 text-xs sm:text-sm">קלע על כל סעיף כדי לקרוא עזרה מלאה</p>
      </div>

      {/* Sections */}
      <div className="divide-y divide-blue-200">
        {sections.map(section => {
          const Icon = section.icon;
          const isExpanded = expandedSections[section.id];

          return (
            <div key={section.id}>
              <button
                onClick={() => toggleSection(section.id)}
                className="w-full p-4 sm:p-5 hover:bg-blue-100/50 transition flex items-center justify-between text-right"
              >
                <div className="flex items-center gap-3 flex-1">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-blue-900 flex-shrink-0" />
                  <h3 className="font-bold text-sm sm:text-base text-blue-900">{section.title}</h3>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-slate-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 sm:px-5 pb-4 sm:pb-5 bg-white border-t border-blue-100">
                  <ul className="space-y-2 sm:space-y-3">
                    {section.content.map((item, idx) => (
                      <li key={idx} className="flex gap-3 text-xs sm:text-sm text-slate-700">
                        <span className="text-blue-600 font-bold flex-shrink-0 mt-1">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="bg-blue-900/5 p-4 sm:p-5 border-t border-blue-200 flex items-center justify-between gap-3">
        <p className="text-[11px] sm:text-xs text-slate-600">
          ❓ צריכי עזרה נוספת? לחצי על הכפתור
        </p>
        <Link
          to={createPageUrl('UserGuide')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg font-bold text-xs sm:text-sm transition flex-shrink-0 whitespace-nowrap"
        >
          📚 מדריך מלא
        </Link>
      </div>
    </div>
  );
}