import React from 'react';
import { MessageSquare } from 'lucide-react';

export default function QualitativeSummary({ data, onChange }) {
  return (
    <section className="bg-gradient-to-br from-white to-amber-50/30 dark:from-slate-800 dark:to-slate-700 rounded-2xl shadow-lg border-t-4 border-amber-600 dark:border-amber-500 p-4 sm:p-6 hover:shadow-xl transition-shadow">
      <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-700 to-orange-700 dark:from-amber-400 dark:to-orange-400 mb-4 sm:mb-6 border-b-2 border-amber-100 dark:border-slate-600 pb-3 flex items-center gap-2 text-base sm:text-xl leading-tight">
        <div className="bg-gradient-to-br from-amber-600 to-orange-600 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
          <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </div>
        <span style={{ wordBreak: 'keep-all', overflowWrap: 'break-word' }}>סיכום והתרשמות</span>
      </h3>
      <div className="space-y-4">
        <textarea
          value={data.impression}
          onChange={(e) => onChange('impression', e.target.value)}
          className="w-full border border-slate-100 rounded-2xl p-5 text-sm focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 outline-none bg-amber-50/20 resize-none h-40 font-medium shadow-inner transition-all"
          placeholder="תארי כאן את אופי הבת, שיח, שפת גוף ונקודות משמעותיות..."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            value={data.qualities}
            onChange={(e) => onChange('qualities', e.target.value)}
            placeholder="כוחות בולטים (מנהיגותית, יצירתית...)"
            className="w-full border-b border-slate-200 py-2 outline-none focus:border-blue-900 text-sm font-bold italic transition-colors"
          />
          <input
            type="text"
            value={data.keyQuote}
            onChange={(e) => onChange('keyQuote', e.target.value)}
            placeholder="ציטוט מפתח מהראיון..."
            className="w-full border-b border-slate-200 py-2 outline-none focus:border-blue-900 text-sm font-bold italic transition-colors"
          />
        </div>
      </div>
    </section>
  );
}