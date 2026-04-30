import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function ParentFAQ() {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      q: "מה הם דרישות הרישום?",
      a: "צריך להעלות: תמונה של התלמידה, מספר ת.ז., תאריך לידה, טלפון הורים וכן תעודת מחצית א'. מסמכים נוספים כמו תעודות הצטיינות או מכתבי המלצה יכולים לסייע."
    },
    {
      q: "כמה זמן לוקח הטיפול בבקשה?",
      a: "בדרך כלל 3-5 ימי עבודה. תקבלו אימייל כאשר הרישום עובר, וזה יכלול תאריך לראיון."
    },
    {
      q: "מה אם יש ת.ז. זרה או נתונים חסרים?",
      a: "אפשר להשלים מסמכים בדואר או ישירות לבית הספר. צרו קשר עם צוות ההקבלות לעזרה."
    },
    {
      q: "איך יודעים מה הוחלט על התלמידה?",
      a: "תקבלו הודעה בדואר אלקטרוני עם ההחלטה (התקבלה, על תנאי, או נדחתה) וביאור."
    },
    {
      q: "מה עושים אם התלמידה קיבלה הזמנה לראיון?",
      a: "בית הספר יצור קשר טלפוני לתיאום מועד. הראיון נמשך בדרך כלל 30-45 דקות."
    },
    {
      q: "האם יש עלות לרישום?",
      a: "לא, הרישום הוא חינם לחלוטין."
    },
    {
      q: "מה הם משאבים מוסדיים?",
      a: "בית הספר מציע תמיכה אקדמית (שיעורים פרטיים, קבוצות קטנות), חוגים, ייעוץ תלמידתי, ותמיכה רוחנית."
    },
    {
      q: "איך עובד תהליך בחירת החברות?",
      a: "לאחר קבלה, התלמידה מקבלת קישור לבחור עד 3 חברות מתלמידות שקבלו גם כן. בית הספר משבץ לכיתות מאוזנות."
    }
  ];

  return (
    <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-6 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <HelpCircle className="w-6 h-6 text-blue-900" />
        <h3 className="text-xl font-black text-blue-900">שאלות נפוצות ההורים</h3>
      </div>

      <div className="space-y-2">
        {faqs.map((item, index) => (
          <div key={index} className="bg-white rounded-lg border border-blue-100">
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-start justify-between p-4 hover:bg-blue-50 transition"
            >
              <span className="font-bold text-slate-800 text-right flex-grow pr-4 text-sm">
                {item.q}
              </span>
              <ChevronDown 
                className={`w-5 h-5 text-blue-900 flex-shrink-0 transition-transform ${
                  openIndex === index ? 'rotate-180' : ''
                }`}
              />
            </button>
            
            {openIndex === index && (
              <div className="px-4 pb-4 pt-0 border-t border-blue-100 bg-blue-50 rounded-b-lg">
                <p className="text-slate-700 text-sm leading-relaxed">{item.a}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}