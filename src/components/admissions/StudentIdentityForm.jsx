import React from 'react';
import { User } from 'lucide-react';

export default function StudentIdentityForm({ data, onChange }) {
  const maskEmail = (email) => {
    if (!email || email.length < 3) return email;
    const [username, domain] = email.split('@');
    if (!domain) return email;
    if (username.length <= 2) return email;
    return `${username.substring(0, 2)}${'*'.repeat(Math.min(username.length - 2, 5))}@${domain}`;
  };



  return (
    <section className="bg-gradient-to-br from-white to-blue-50/30 dark:from-slate-800 dark:to-slate-700 rounded-2xl shadow-lg border-t-4 border-blue-900 dark:border-blue-600 p-4 sm:p-6 hover:shadow-xl transition-shadow">
      <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-900 to-indigo-900 dark:from-blue-400 dark:to-indigo-400 mb-4 sm:mb-6 border-b-2 border-blue-100 dark:border-slate-600 pb-3 flex items-center gap-2 text-base sm:text-xl break-words">
        <span className="bg-gradient-to-br from-blue-900 to-indigo-900 p-1.5 sm:p-2 rounded-lg flex-shrink-0 flex items-center justify-center">
          👤
        </span>
        <span className="break-keep">זהות המועמדת</span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Student Photo & ID - From Registration */}
        <div className="md:col-span-2">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3 block">
            תמונת המועמדת + ת.ז. (מהרישום הראשוני)
          </label>
          <div className="flex gap-4 items-start bg-blue-50 p-4 rounded-lg border border-blue-200">
            {data.studentPhoto ? (
              <div className="flex-shrink-0">
                <img
                  src={data.studentPhoto}
                  alt="תמונת תלמידה"
                  className="h-24 w-24 object-cover rounded-lg border-2 border-slate-300 shadow-md"
                />
                <p className="text-xs font-bold text-slate-600 mt-2">תמונה: ✓</p>
              </div>
            ) : (
              <div className="flex-shrink-0 h-24 w-24 bg-slate-200 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-400">
                <span className="text-xs text-slate-500 font-bold">-</span>
              </div>
            )}
            <div className="flex-grow">
              {data.studentId && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-slate-600 uppercase mb-1">מספר ת.ז.</p>
                  <p className="text-lg font-black text-blue-900">{data.studentId}</p>
                </div>
              )}
              {data.studentBirthDate && (
                <div className="mb-4">
                  <p className="text-xs font-bold text-slate-600 uppercase mb-1">תאריך לידה</p>
                  <p className="text-sm font-bold text-slate-800">{new Date(data.studentBirthDate).toLocaleDateString('he-IL')}</p>
                </div>
              )}
              {data.parentPhone && (
                <div>
                  <p className="text-xs font-bold text-slate-600 uppercase mb-1">טלפון הורים</p>
                  <p className="text-sm font-bold text-slate-800">{data.parentPhone}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            שם התלמידה המלא
          </label>
          <input
            type="text"
            value={data.studentName}
            onChange={(e) => onChange('studentName', e.target.value)}
            placeholder="שם מלא..."
            className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none font-bold text-lg transition-colors"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide flex items-center gap-2">
            כתובת מייל
            <span className="text-[9px] text-slate-400 font-normal normal-case">(מוצפן באחסון)</span>
          </label>
          <input
            type="email"
            value={data.studentEmail || ''}
            onChange={(e) => onChange('studentEmail', e.target.value)}
            placeholder="email@example.com"
            className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none font-bold text-lg transition-colors"
          />
          {data.studentEmail && (
            <p className="text-[10px] text-slate-400 mt-1">
              תצוגה מוגנת: {maskEmail(data.studentEmail)}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            מוסד לימודים קודם
          </label>
          <input
            type="text"
            value={data.prevSchool}
            onChange={(e) => onChange('prevSchool', e.target.value)}
            placeholder="בית ספר יסודי..."
            className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none text-sm font-bold transition-colors"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            טלפון ההורים
          </label>
          <input
            type="tel"
            value={data.parentPhone || ''}
            onChange={(e) => onChange('parentPhone', e.target.value)}
            placeholder="050-1234567..."
            className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none font-bold text-lg transition-colors"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            אחוז נוכחות בבית ספר
          </label>
          <input
            type="number"
            min="0"
            max="100"
            value={data.attendancePercentage || ''}
            onChange={(e) => onChange('attendancePercentage', parseInt(e.target.value) || 0)}
            placeholder="95"
            className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none font-bold text-lg transition-colors"
          />
          {data.attendancePercentage && (
            <p className="text-[10px] text-slate-400 mt-1">
              נוכחות: {data.attendancePercentage}%
            </p>
          )}
        </div>

        {/* Additional Identity Information */}
        <div className="md:col-span-2 bg-blue-100/30 rounded-lg p-4 border border-blue-200">
          <p className="text-xs font-bold text-blue-900 uppercase mb-4 block">פרטים נוספים מתעודת הזהות</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                כתובת מגורים - רחוב ומספר
              </label>
              <input
                type="text"
                value={data.addressStreet || ''}
                onChange={(e) => onChange('addressStreet', e.target.value)}
                placeholder="רחוב הזוהר 42..."
                className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none text-sm font-bold transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                עיר/ישוב
              </label>
              <input
                type="text"
                value={data.city || ''}
                onChange={(e) => onChange('city', e.target.value)}
                placeholder="ירושלים..."
                className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none text-sm font-bold transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                מקום לידה
              </label>
              <input
                type="text"
                value={data.birthPlace || ''}
                onChange={(e) => onChange('birthPlace', e.target.value)}
                placeholder="ישראל..."
                className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none text-sm font-bold transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                שם אב + שם אם
              </label>
              <input
                type="text"
                value={data.parentNames || ''}
                onChange={(e) => onChange('parentNames', e.target.value)}
                placeholder="דוד כהן ודרורה כהן..."
                className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none text-sm font-bold transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                שפות מדוברות
              </label>
              <input
                type="text"
                value={data.languages || ''}
                onChange={(e) => onChange('languages', e.target.value)}
                placeholder="עברית, אנגלית, רוסית..."
                className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none text-sm font-bold transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                מספר דרכון (אם קיים)
              </label>
              <input
                type="text"
                value={data.passportNumber || ''}
                onChange={(e) => onChange('passportNumber', e.target.value)}
                placeholder="12345678..."
                className="w-full border-b-2 border-slate-100 py-2 focus:border-blue-900 outline-none text-sm font-bold transition-colors"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}