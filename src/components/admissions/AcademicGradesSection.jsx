import React from 'react';
import { BookOpen } from 'lucide-react';
import SliderInput from './SliderInput';

export default function AcademicGradesSection({ grades, notes, onGradeChange, onNotesChange }) {
  const gradeFields = [
    { key: 'chassidut', label: 'חסידות' },
    { key: 'english', label: 'אנגלית' },
    { key: 'math', label: 'מתמטיקה' },
    { key: 'expression', label: 'הבעה' }
  ];

  return (
    <section className="bg-gradient-to-br from-white to-green-50/30 rounded-2xl shadow-lg border-t-4 border-green-600 p-4 sm:p-6 hover:shadow-xl transition-shadow">
      <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-green-700 to-emerald-700 mb-4 sm:mb-6 border-b-2 border-green-100 pb-3 flex items-center gap-2 text-base sm:text-xl leading-tight">
        <div className="bg-gradient-to-br from-green-600 to-emerald-600 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
          <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <span style={{ wordBreak: 'keep-all', overflowWrap: 'break-word' }}>הישגים לימודיים</span>
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          {gradeFields.map(field => (
            <SliderInput
              key={field.key}
              label={field.label}
              value={grades[field.key]}
              onChange={(val) => onGradeChange(field.key, val)}
              min={0}
              max={100}
            />
          ))}
        </div>
        <div className="flex flex-col h-full">
          <label className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wide">
            הערות פדגוגיות ונתוני עזר
          </label>
          <textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            className="w-full flex-grow border rounded-xl p-4 text-sm focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 outline-none bg-slate-50/50 resize-none min-h-[160px] shadow-inner transition-all"
            placeholder="תיעוד אבחונים, קשיים או חוזקות מיוחדות..."
          />
        </div>
      </div>
    </section>
  );
}