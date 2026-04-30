import React, { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function SupportFAQ() {
  const [openIndex, setOpenIndex] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  // Only show to admins
  if (currentUser && currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <h1 className="text-2xl font-black text-slate-800 mb-3">⛔ גישה מוגבלת</h1>
          <p className="text-slate-600 mb-6">דף זה זמין למנהלים בלבד</p>
          <Link
            to={createPageUrl('Admissions')}
            className="inline-block bg-blue-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-black"
          >
            חזור לעמוד הבית
          </Link>
        </div>
      </div>
    );
  }

  const faqs = [
    {
      category: "רישום ראשוני",
      items: [
        {
          q: "מה הם המסמכים הנדרשים לרישום?",
          a: "צריך להעלות: תמונת תלמידה, ת.ז., תאריך לידה, טלפון הורים וכן תעודת מחצית א'. אפשר להעלות גם מסמכים נוספים כמו תעודות הצטיינות, מכתבי המלצה וכו'."
        },
        {
          q: "האם אפשר לשנות נתונים לאחר הרישום?",
          a: "כן, אפשר לערוך את הרישום עד שלב הראיון. אחרי הראיון, יש לפנות ישירות לבית הספר."
        },
        {
          q: "כמה זמן לוקח עיבוד הרישום?",
          a: "בדרך כלל 3-5 ימי עבודה. נשלח אימייל כאשר הרישום אושר וזוהה תאריך לראיון."
        }
      ]
    },
    {
      category: "ראיונות וניהול",
      items: [
        {
          q: "איך קובעים תאריך לראיון?",
          a: "צוות ההקבלות יצור איתכם קשר לתיאום מועד. הראיון נמשך כ-30-45 דקות."
        },
        {
          q: "מה המשמעות של 'על תנאי'?",
          a: "זה אומר שהתלמידה מוכשרת אך צריך בירור נוסף או ראיון שני. בית הספר יצור קשר לתיאום המשך."
        },
        {
          q: "כמה ערכים חשובים בהערכת המועמדות?",
          a: "המערכת בודקת: רוחניות (20%), התנהגות (20%), שמירה על תקנון (20%), ציונים אקדמיים ועוד."
        }
      ]
    },
    {
      category: "בחירת חברות ושיבוץ כיתות",
      items: [
        {
          q: "איך עובד תהליך בחירת החברות?",
          a: "תלמידה מקבלת קישור לבחור עד 3 חברות מהתלמידות המקובלות גם כן. המערכת משבצת בהתאם."
        },
        {
          q: "מה קורה אם החברה שבחרתי לא בחרה אותי?",
          a: "המערכת מנסה לשמור על קבוצות מצליחות, אבל לא תמיד אפשר. בית הספר משבץ לכיתה מתאימה."
        },
        {
          q: "מתי אקבל את הידיעה על הכיתה שלי?",
          a: "לאחר סיום בחירות החברות, בדרך כלל תוך שבוע מקבלים את רשימת הכיתות."
        }
      ]
    },
    {
      category: "משאבים מוסדיים",
      items: [
        {
          q: "אילו משאבים זמינים בבית הספר?",
          a: "בית הספר מציע: תמיכה אקדמית, חוגי חוגים, תיקיון דתי, ייעוץ תלמידתי וקבוצות מיומנויות חברתיות."
        },
        {
          q: "איך מגישים בקשה לתמיכה מיוחדת?",
          a: "לאחר קבלה מותנית, בית הספר יצור איתכם קשר לדון בצרכים מיוחדים."
        }
      ]
    },
    {
      category: "טכני ובעיות",
      items: [
        {
          q: "מה אעשה אם העלאת הקובץ נכשלה?",
          a: "בדוק שהקובץ לא גדול מ-10MB, וקרא למעבר חוזר. אם הבעיה נמשכת, רענן את הדף ונסה שוב."
        },
        {
          q: "הסיסטם איטי מאוד, מה עשות?",
          a: "נסה לרענן את הדף (F5), נקה cache של הדפדפן, או נסה בדפדפן אחר. אם הבעיה נמשכת, פנה לתמיכה."
        },
        {
          q: "איבדתי את הקישור לבחירת חברות",
          a: "הקישור נשלח במייל. אם לא מצאת, בדוק את תיקייה הספאם ובקש קישור נוסף מבית הספר."
        }
      ]
    }
  ];

  const filteredFaqs = faqs.map(category => ({
    ...category,
    items: category.items.filter(item => 
      item.q.includes(searchQuery) || item.a.includes(searchQuery)
    )
  })).filter(category => category.items.length > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 py-12" dir="rtl">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-blue-900 mb-3">שאלות ותשובות</h1>
          <p className="text-lg text-slate-600 mb-6">מצא תשובות לשאלות נפוצות על מערכת הקבלות</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 relative">
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="חפש שאלה..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-12 pl-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900 text-lg"
            />
          </div>
        </div>

        {/* FAQs */}
        <div className="space-y-6">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((category, categoryIndex) => (
              <div key={categoryIndex} className="space-y-3">
                <h2 className="text-xl font-black text-blue-900 bg-blue-100 px-4 py-3 rounded-lg">
                  {category.category}
                </h2>
                
                <div className="space-y-2">
                  {category.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="bg-white rounded-lg border border-slate-200 shadow-sm">
                      <button
                        onClick={() => setOpenIndex(openIndex === `${categoryIndex}-${itemIndex}` ? null : `${categoryIndex}-${itemIndex}`)}
                        className="w-full flex items-start justify-between p-4 hover:bg-slate-50 transition"
                      >
                        <span className="font-bold text-slate-800 text-right flex-grow pr-4">
                          {item.q}
                        </span>
                        <ChevronDown 
                          className={`w-5 h-5 text-blue-900 flex-shrink-0 transition-transform ${
                            openIndex === `${categoryIndex}-${itemIndex}` ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      
                      {openIndex === `${categoryIndex}-${itemIndex}` && (
                        <div className="px-4 pb-4 pt-0 border-t border-slate-100 bg-slate-50 rounded-b-lg">
                          <p className="text-slate-700 leading-relaxed">{item.a}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl border-2 border-dashed border-slate-300">
              <p className="text-slate-500 text-lg">לא מצאנו תשובות התואמות לחיפוש שלך</p>
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div className="mt-12 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-8 text-white text-center">
          <h3 className="text-2xl font-black mb-3">לא מצאת את התשובה שלך?</h3>
          <p className="mb-6 text-blue-100">פנה אלינו ישירות בדוא"ל</p>
          <a
            href="mailto:support@mitov.school"
            className="inline-block bg-white text-blue-900 px-6 py-3 rounded-xl font-bold hover:bg-blue-50 transition"
          >
            📧 שלח הודעה
          </a>
        </div>

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Link
            to={createPageUrl('Admissions')}
            className="text-blue-900 font-bold hover:underline"
          >
            ← חזור למערכת
          </Link>
        </div>
      </div>
    </div>
  );
}