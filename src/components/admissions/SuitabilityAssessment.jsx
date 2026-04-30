import React from 'react';
import { Scale } from 'lucide-react';
import SliderInput from './SliderInput';

export default function SuitabilityAssessment({ suitability, bonuses, onSuitabilityChange, onBonusChange }) {
  const leftColumn = [
    { key: 'spiritual', label: 'רוחני - יראת שמיים', max: 20, highlight: true },
    { key: 'behavior', label: 'התנהגותי - התנהגות', max: 20, highlight: true },
    { key: 'bylaws', label: 'שמירה על התקנון', max: 20, highlight: true },
    { key: 'social', label: 'חברתי-רגשי', max: 8, highlight: true }
  ];

  const rightColumn = [
    { key: 'academicFunc', label: 'לימודי - התמדה', max: 8, highlight: true },
    { key: 'background', label: 'רקע סביבתי מהבית', max: 4, highlight: true },
    { key: 'extra', label: 'הופעה בראיון / הורים', max: 4, highlight: true },
    { key: 'test', label: 'מבחן כניסה חסידי- חב"ד', max: 16, highlight: true }
  ];

  return (
    <section className="bg-gradient-to-br from-white to-purple-50/30 dark:from-slate-800 dark:to-slate-700 rounded-2xl shadow-lg border-t-4 border-purple-600 dark:border-purple-500 p-4 sm:p-6 hover:shadow-xl transition-shadow">
      <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-700 to-violet-700 dark:from-purple-400 dark:to-violet-400 mb-4 sm:mb-6 border-b-2 border-purple-100 dark:border-slate-600 pb-3 flex items-center gap-2 text-base sm:text-xl leading-tight">
        <div className="bg-gradient-to-br from-purple-600 to-violet-600 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
          <Scale className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <span style={{ wordBreak: 'keep-all', overflowWrap: 'break-word' }}>מדדי התאמה</span>
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 mb-8">
        <div className="space-y-6">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b pb-1">
            רוחניות והנהגה
          </h4>
          {leftColumn.map(field => (
            <SliderInput
              key={field.key}
              label={field.label}
              value={suitability[field.key]}
              onChange={(val) => onSuitabilityChange(field.key, val)}
              min={0}
              max={field.max}
              maxPoints={field.max}
              highlight={field.highlight}
            />
          ))}
        </div>
        
        <div className="space-y-6">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b pb-1">
            רקע ומבחן
          </h4>
          {rightColumn.map(field => (
            <SliderInput
              key={field.key}
              label={field.label}
              value={suitability[field.key]}
              onChange={(val) => onSuitabilityChange(field.key, val)}
              min={0}
              max={field.max}
              maxPoints={field.max}
              highlight={field.highlight}
            />
          ))}
        </div>
      </div>

      {/* Bonuses */}
      <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-6 max-w-xl mx-auto">
        <div className="text-amber-900 font-black text-base uppercase text-center mb-5 border-b border-amber-200 pb-2">
          ⭐ בונוסים
        </div>
        <div className="flex flex-col md:flex-row gap-4 justify-center items-center flex-wrap">
          <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl hover:bg-amber-100 transition border border-amber-200 bg-white/80 font-black text-sm text-amber-900 uppercase w-full md:w-auto">
            <input
              type="checkbox"
              checked={bonuses.chabad}
              onChange={(e) => onBonusChange('chabad', e.target.checked)}
              className="w-6 h-6 accent-amber-600 shadow-sm rounded"
            />
            <span>בוגרת בית ספר חב"ד (+1)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl hover:bg-amber-100 transition border border-amber-200 bg-white/80 font-black text-sm text-amber-900 uppercase w-full md:w-auto">
            <input
              type="checkbox"
              checked={bonuses.city}
              onChange={(e) => onBonusChange('city', e.target.checked)}
              className="w-6 h-6 accent-amber-600 shadow-sm rounded"
            />
            <span>תושבת העיר (+1)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl hover:bg-amber-100 transition border border-amber-200 bg-white/80 font-black text-sm text-amber-900 uppercase w-full md:w-auto">
            <input
              type="checkbox"
              checked={bonuses.chassidicOrg}
              onChange={(e) => onBonusChange('chassidicOrg', e.target.checked)}
              className="w-6 h-6 accent-amber-600 shadow-sm rounded"
            />
            <span>ארגון חסידי (+1)</span>
          </label>
        </div>
      </div>
    </section>
  );
}