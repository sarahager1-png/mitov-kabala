import React, { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, FileText, Bell, Mail, Users, CheckCircle2, Settings, BarChart3, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function UserGuide() {
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const guides = [
  {
    id: 'getting-started',
    title: '🚀 התחלה מהירה',
    icon: Zap,
    content: [
    'היכנסי למערכת עם כתובת מייל ודרגה של מנהלת',
    'בחרי בית ספר מרשימת המוסדות שלך',
    'עברי לעמוד "ראיון קבלה" לניהול המועמדות',
    'צפי בכרטסית העזרה למידע מהיר',
    'הזיני את פרטי כל מועמדת ושמרי']

  },
  {
    id: 'registration-management',
    title: '📝 ניהול מועמדות',
    icon: FileText,
    content: [
    'שלח קישור רישום להורים דרך WhatsApp או דוא"ל',
    'הזיני את פרטי התלמידה: שם, תעודת זהות, תאריך לידה',
    'הוסיפי מידע על בית הספר הקודם',
    'העלי מסמכים: דוח ציונים, תעודות, תמונה',
    'שמרי את הרישום כדי ליצור רשומה במערכת',
    'ערכי מידע בכל עת - השינויים נשמרים באוטומט']

  },
  {
    id: 'scoring-system',
    title: '📊 מערכת הציונים המלאה',
    icon: BarChart3,
    content: [
    '👨‍🎓 ציונים אקדמיים (0-20 נקודות):',
    '   • ממוצע של 4 מקצועות: חסידות, אנגלית, מתמטיקה, ביטוי',
    '   • חלוקה: כל 5 נקודות בממוצע = 1 נקודה בציון',
    '',
    '✅ מדדי התאמה (0-80 נקודות):',
    '   • רוחניות, התנהגות, תקנון (כל אחד עד 20)',
    '   • חברתיות, תפקוד אקדמי (כל אחד עד 10)',
    '   • רקע, תחומי עניין, מבחן (עד 5, 5, 10)',
    '',
    '🎁 בונוסים (0-3 נקודות, כל אחד 1 נקודה):',
    '   • בוגרת בית ספר חב"ד: +1 נקודה',
    '   • תושבת העיר: +1 נקודה',
    '   • ארגון חסידי: +1 נקודה',
    '',
    '💯 סה"כ = אקדמיים + התאמה + בונוסים']

  },
  {
    id: 'decision-making',
    title: '🎯 קבלת החלטות',
    icon: CheckCircle2,
    content: [
    'הציון מ-0-100 קובע את ההסיבה הראשונית',
    'סף ברירת מחדל: 65 נקודות (עדכני בהגדרות)',
    'ציון גבוה (85+): "התאמה גבוהה" ✅',
    'ציון עובר (65-84): "עוברת סף" 👍',
    'ציון נמוך (0-64): "נדרש בירור" ⚠️',
    '',
    'אם רוחניות/התנהגות/תקנון < 10:',
    '   • אזהרה קריטית - בדוק תנאים מיוחדים',
    '   • אם לא בוגרת חב"ד = דחייה לפי מדיניות',
    '   • אם בוגרת חב"ד = אפשר "על תנאי" עם בירור']

  },
  {
    id: 'communication',
    title: '📧 תקשורת עם משפחות',
    icon: Mail,
    content: [
    '✉️ דוא"ל של החלטה: שלחי לתלמידה והורים',
    '   • בחרי ממקבץ תבניות מוכנות',
    '   • אפשרות להוסיף הערות אישיות',
    '',
    '💬 WhatsApp: שלחי קישור/הודעה ישירה',
    '   • יוצר קישור wa.me אוטומטי',
    '   • יכול להעתיק הודעה וליצור WhatsApp',
    '',
    '📋 קישור טופס רישום:',
    '   • שלחי להורים לפני הראיון',
    '   • אפשר דרך דוא"ל, WhatsApp או העתקה ידנית',
    '',
    '🎓 דוא"ל לתלמידות שהתקבלו:',
    '   • בחירת חברות לכיתה',
    '   • תקנון בית הספר',
    '   • טופס התחייבות']

  },
  {
    id: 'notifications',
    title: '🔔 מערכת התראות אוטומטית',
    icon: Bell,
    content: [
    'התראות נשלחות באוטומט כאשר:',
    '   • מועמדת חדשה נוצרה ברישום',
    '   • ציון עובר את סף הקבלה',
    '   • נדרש בירור נוסף (על תנאי)',
    '   • החלטה סופית נקבעת',
    '',
    'איך לראות התראות:',
    '   • בדוק את פעמון ⏲️ בפינה עליונה ימנית',
    '   • לחץ לפתיחת הפנל',
    '   • לחץ על הודעה כדי להסתיר (סימן כנקראת)',
    '',
    'הודעות שמורות בתוך המערכת',
    'לא נרשלחות דוא"ל של התראות אוטומטי']

  },
  {
    id: 'data-management',
    title: '💾 ניהול נתונים ודוחות',
    icon: Users,
    content: [
    '📊 צפה בהיסטוריית כל המועמדות:',
    '   • כל מועמדת עם ציון, החלטה, תאריך',
    '   • סנן לפי: שלב קבלה, החלטה, טווח ציונים',
    '   • סדר לפי: ציון, תאריך (עולה/יורד)',
    '',
    '📥 הורדת דוח CSV:',
    '   • קובץ Excel עם כל המועמדות',
    '   • כולל: שם, מייל, ציון, החלטה, תאריך',
    '   • אפשר להוסיף עוד עמודות כרצון',
    '',
    '📝 צפה בשינויים על כל רישום:',
    '   • מי שינה? (שם המנהלת)',
    '   • מתי? (תאריך ושעה)',
    '   • מה השתנה? (תיאור הפעולה)',
    '   • בסדר כרונולוגי אחורה']

  },
  {
    id: 'settings',
    title: '⚙️ הגדרות וכיוונון',
    icon: Settings,
    content: [
    '🎓 סף הקבלה:',
    '   • ברירת מחדל: 65 נקודות',
    '   • שנה לפי דרישות המוסד שלך',
    '   • משפיע על סיווג המועמדות',
    '',
    '🏫 פרטי בית הספר:',
    '   • שם המוסד (משמש בדוא"ל ודוחות)',
    '   • לוגו בית הספר (URL)',
    '   • משקלות ציונים מותאמים (אם רוצים)',
    '',
    '📧 תבניות דוא"ל:',
    '   • אפשר לערוך תבניות קיימות',
    '   • יוצר חדשות בהגדרות',
    '   • משתנים מוגדרים: {{studentName}}, {{totalScore}}']

  },
  {
    id: 'user-management',
    title: '👥 ניהול משתמשות',
    icon: Users,
    content: [
    'הוספת משתמשת חדשה למערכת:',
    '   1. לחצי על "הגדרות" בתפריט העליון',
    '   2. בחרי בלשונית "משתמשים"',
    '   3. מלאי שם מלא + כתובת מייל',
    '   4. בחרי תפקיד: "מנהל" (גישה מלאה) או "משתמש רגיל"',
    '   5. לחצי "הוסף משתמש" - המשתמשת תקבל הזמנה במייל',
    '',
    'שליחת הזמנה ישירה:',
    '   • ניתן גם לשלוח הזמנת כניסה במייל מהלשונית "שלח הזמנה"',
    '   • המשתמשת תלחץ על הקישור ותכין סיסמה',
    '',
    'שינוי תפקיד משתמשת:',
    '   • לחצי על "שנה תפקיד" ליד שם המשתמשת',
    '   • ניתן לשנות בין "מנהלת" ל"משתמשת רגילה"',
    '',
    'הסרת משתמשת:',
    '   • לחצי על כפתור המחיקה ליד שם המשתמשת',
    '   • ניתן להסיר כל משתמשת חוץ מהמנהלת הנוכחית',
    '',
    '⚠️ שים לב: רק מנהלות יכולות לנהל משתמשות']
  },
  {
    id: 'tips-and-tricks',
    title: '💡 טיפים וטריקים',
    icon: Zap,
    content: [
    '✨ ערוך בזמן אמת:',
    '   • שמור נתונים אוטומטיים בעדכונים',
    '   • לא צריך לעזוב את הדף',
    '',
    '🔍 חיפוש חכם:',
    '   • סנן לפי ציון, שלב קבלה, החלטה',
    '   • שלבים: טיוטה, הגשה, ראיון, החלטה',
    '',
    '📱 תקשורת עם משפחות:',
    '   • כל המועמדות מניהול ראיון קבלה',
    '   • ניתן להעתיק מיילים ישירות',
    '',
    '💾 גיבוי וחזרה:',
    '   • כל נתונים שמורים בשרת',
    '   • הוריד CSV לבטיחות נוסף',
    '   • היסטוריה מלאה של כל שינוי']

  }];


  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 sm:p-6 md:p-8">
      {/* Header */}
      <div className="max-w-4xl mx-auto mb-8">
        <Link
          to={createPageUrl('Admissions')}
          className="text-blue-600 hover:text-blue-900 text-sm font-bold mb-4 block">

          ← חזרי לניהול מועמדות
        </Link>
        
        <div className="bg-white rounded-2xl shadow-lg border-t-8 border-blue-900 p-6 sm:p-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-blue-900 p-3 rounded-xl">
              <BookOpen className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-blue-900">מדריך משתמש מלא</h1>
              <p className="text-slate-600 text-sm sm:text-base mt-1">כל מה שצריך לדעת על מערכת מיטוב</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto space-y-3">
        {guides.map((section) => {
          const Icon = section.icon;
          const isExpanded = expandedSections[section.id];

          return (
            <div
              key={section.id}
              className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">

              <button
                onClick={() => toggleSection(section.id)}
                className="w-full p-5 sm:p-6 hover:bg-slate-50 transition flex items-center justify-between">

                <div className="flex items-center gap-3 flex-1 text-right">
                  <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-blue-900 flex-shrink-0" />
                  <h2 className="font-bold text-sm sm:text-base text-blue-900">{section.title}</h2>
                </div>
                {isExpanded ?
                <ChevronUp className="w-5 h-5 text-slate-400 flex-shrink-0" /> :

                <ChevronDown className="w-5 h-5 text-slate-400 flex-shrink-0" />
                }
              </button>

              {isExpanded &&
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 bg-slate-50 border-t border-slate-200">
                  <div className="space-y-2 sm:space-y-3">
                    {section.content.map((item, idx) =>
                  <p key={idx} className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                        {item}
                      </p>
                  )}
                  </div>
                  {section.id === 'user-management' && (
                    <div className="mt-4">
                      <Link
                        to={createPageUrl('SchoolSettings') + '?tab=users'}
                        className="inline-flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-800 transition"
                      >
                        <Users className="w-4 h-4" />
                        עבורי לניהול משתמשות
                      </Link>
                    </div>
                  )}
                </div>
              }
            </div>);

        })}
      </div>

      {/* Footer */}
      <div className="max-w-4xl mx-auto mt-8 bg-blue-900 text-white rounded-2xl p-6 sm:p-8 text-center">
        <p className="font-bold text-lg mb-3">✨ כל מצטיינת צריכה כלים מעולים</p>
        <p className="text-blue-100 text-sm mb-4">אנחנו כאן כדי לעזור. בהצלחה בניהול קבלות!</p>
        <Link
          to={createPageUrl('Admissions')}
          className="inline-block bg-white text-blue-900 px-6 py-3 rounded-lg font-bold hover:bg-slate-100 transition">

          חזרי לניהול מועמדות
        </Link>
      </div>
    </div>);

}