import React, { useState } from 'react';
import { ChevronDown, BarChart3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function AnalyticsSummary({ registrations, passThreshold, onThresholdChange }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const stats = [
    { label: 'סה"כ מועמדויות', count: registrations.length, color: 'border-blue-900', icon: '📋' },
    { label: 'התקבלות', count: registrations.filter(r => r.decision === 'התקבלה').length, color: 'border-green-600', icon: '✅' },
    { label: 'על תנאי', count: registrations.filter(r => r.decision === 'על תנאי').length, color: 'border-amber-600', icon: '⏳' },
    { label: 'דחויות', count: registrations.filter(r => r.decision === 'נדחתה').length, color: 'border-red-600', icon: '❌' }
  ];

  return (
    <div className="max-w-7xl mx-auto mb-6">
      {/* Collapsed View */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full bg-white rounded-lg p-4 shadow-sm border border-slate-200 hover:border-slate-300 transition flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <BarChart3 className="w-5 h-5 text-blue-900" />
          <div className="text-right">
            <p className="font-bold text-slate-800 text-sm">סיכום אנליטיקה</p>
            <p className="text-xs text-slate-500">
              {stats[0].count} מועמדויות • {stats[1].count} התקבלות • {stats[2].count} על תנאי
            </p>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-slate-400 transition ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {/* Expanded View */}
      {isExpanded && (
        <div className="mt-3 space-y-3 animate-in fade-in-0 slide-in-from-top-2 duration-300">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {stats.map((stat, idx) => (
              <div key={idx} className={`bg-white rounded-lg p-3 shadow-sm border-l-4 ${stat.color}`}>
                <p className="text-xs text-slate-500 font-bold mb-1">{stat.label}</p>
                <p className="text-2xl font-black">{stat.count}</p>
              </div>
            ))}
          </div>

          {/* Score Distribution */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-3 border border-blue-200">
            <p className="text-xs font-bold text-slate-600 mb-2">📊 התפלגות ציונים:</p>
            <div className="grid grid-cols-5 gap-1">
              {[
                { range: '81-100', label: '⭐ מעולה', color: 'text-green-700' },
                { range: '61-80', label: '✅ טוב', color: 'text-blue-700' },
                { range: '41-60', label: '⚠️ בינוני', color: 'text-yellow-700' },
                { range: '21-40', label: '❌ נמוך', color: 'text-orange-700' },
                { range: '0-20', label: '🔴 קריטי', color: 'text-red-700' }
              ].map(({ range, label, color }) => {
                const [min, max] = range.split('-').map(Number);
                const count = registrations.filter(r => r.totalScore >= min && r.totalScore <= max).length;
                return (
                  <div key={range} className="text-center">
                    <p className={`text-sm font-black ${color}`}>{count}</p>
                    <p className="text-[9px] text-slate-600">{label.split(' ')[0]}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 flex-wrap">
            <Link
              to={createPageUrl('ResourcesManagement')}
              className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2"
            >
              🛠️ משאבים
            </Link>
            <button
              onClick={() => {
                const newThreshold = prompt('הזן סף ציון מעבר חדש (ברירת מחדל: 65)', passThreshold);
                if (newThreshold && !isNaN(newThreshold)) {
                  onThresholdChange(parseInt(newThreshold));
                }
              }}
              className="bg-slate-700 hover:bg-slate-800 text-white px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2"
            >
              ⚙️ סף
            </button>
          </div>
        </div>
      )}
    </div>
  );
}