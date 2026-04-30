import React from 'react';

export default function WeightsVisualizer({ weights, type = 'suitability', onChange }) {
  const fields = type === 'suitability' 
    ? [
        { key: 'spiritual', label: 'רוחניות', color: 'bg-indigo-500' },
        { key: 'behavior', label: 'התנהגות', color: 'bg-blue-500' },
        { key: 'bylaws', label: 'תקנון', color: 'bg-cyan-500' },
        { key: 'social', label: 'חברתי', color: 'bg-teal-500' },
        { key: 'academicFunc', label: 'תפקוד לימודי', color: 'bg-green-500' },
        { key: 'background', label: 'רקע', color: 'bg-yellow-500' },
        { key: 'extra', label: 'תחומי עניין', color: 'bg-orange-500' },
        { key: 'test', label: 'מבחן', color: 'bg-red-500' }
      ]
    : [
        { key: 'chabad', label: 'חב"ד', color: 'bg-purple-500' },
        { key: 'city', label: 'עיר', color: 'bg-pink-500' },
        { key: 'chassidicOrg', label: 'ארגון חסידי', color: 'bg-rose-500' }
      ];

  const total = Object.values(weights).reduce((a, b) => a + b, 0);
  const maxValue = type === 'suitability' ? 100 : 30;
  const isValid = total === maxValue;

  return (
    <div className="space-y-6">
      {/* Visual Bar Chart */}
      <div className="bg-slate-50 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-700">תצוגה גרפית</h3>
          <div className={`px-4 py-2 rounded-lg font-bold text-sm ${
            isValid ? 'bg-green-100 text-green-900' : 'bg-red-100 text-red-900'
          }`}>
            סה"כ: {total}/{maxValue} {type === 'suitability' ? '%' : 'נק׳'}
          </div>
        </div>

        {/* Stacked Bar */}
        <div className="w-full bg-slate-200 rounded-full h-12 flex overflow-hidden shadow-inner">
          {fields.map(({ key, color }) => {
            const percentage = (weights[key] / maxValue) * 100;
            return percentage > 0 ? (
              <div
                key={key}
                className={`${color} flex items-center justify-center text-white text-xs font-bold transition-all duration-300`}
                style={{ width: `${percentage}%` }}
              >
                {weights[key] > 5 && weights[key]}
              </div>
            ) : null;
          })}
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2">
          {fields.map(({ key, label, color }) => (
            <div key={key} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded ${color}`}></div>
              <span className="text-xs text-slate-600">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-3">
        {fields.map(({ key, label, color }) => (
          <div key={key} className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded ${color}`}></div>
                <label className="font-bold text-slate-700">{label}</label>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onChange(key, Math.max(0, weights[key] - 1))}
                  className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 transition"
                >
                  −
                </button>
                <span className="font-black text-lg text-slate-900 w-12 text-center">
                  {weights[key]}{type === 'suitability' ? '%' : ''}
                </span>
                <button
                  onClick={() => onChange(key, Math.min(maxValue, weights[key] + 1))}
                  className="w-8 h-8 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-slate-700 transition"
                >
                  +
                </button>
              </div>
            </div>
            <input
              type="range"
              min="0"
              max={maxValue}
              value={weights[key]}
              onChange={(e) => onChange(key, parseInt(e.target.value))}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-blue-900"
              style={{
                background: `linear-gradient(to right, ${color.replace('bg-', '#')} 0%, ${color.replace('bg-', '#')} ${(weights[key] / maxValue) * 100}%, #e2e8f0 ${(weights[key] / maxValue) * 100}%, #e2e8f0 100%)`
              }}
            />
          </div>
        ))}
      </div>

      {/* Warning if not valid */}
      {!isValid && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 text-center">
          <p className="font-bold text-red-900 text-lg">
            ⚠️ הסכום חייב להיות {maxValue} {type === 'suitability' ? '%' : 'נקודות'} בדיוק
          </p>
          <p className="text-red-700 text-sm mt-1">
            נותרו {maxValue - total > 0 ? `עוד ${maxValue - total}` : `יותר מדי ב-${total - maxValue}`}
          </p>
        </div>
      )}
    </div>
  );
}