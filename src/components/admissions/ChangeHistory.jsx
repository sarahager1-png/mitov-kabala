import React from 'react';
import { History, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function ChangeHistory({ history = [] }) {
  if (!history || history.length === 0) {
    return (
      <div className="bg-slate-50 rounded-xl p-4 border-2 border-slate-200">
        <div className="flex items-center gap-2 mb-2">
          <History className="w-4 h-4 text-slate-600" />
          <h3 className="text-sm font-bold text-slate-700">היסטוריית שינויים</h3>
        </div>
        <p className="text-xs text-slate-400">אין היסטוריה עדיין</p>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 rounded-xl p-4 border-2 border-slate-200">
      <div className="flex items-center gap-2 mb-3">
        <History className="w-4 h-4 text-slate-600" />
        <h3 className="text-sm font-bold text-slate-700">היסטוריית שינויים</h3>
      </div>
      
      <div className="space-y-2 max-h-60 overflow-y-auto">
        {[...history].reverse().map((change, index) => (
          <div key={index} className="bg-white rounded-lg p-3 border border-slate-200">
            <div className="flex items-start justify-between mb-1">
              <span className="text-xs font-bold text-blue-900">{change.userName || 'משתמש'}</span>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {change.timestamp ? format(new Date(change.timestamp), 'dd/MM/yyyy HH:mm') : ''}
              </span>
            </div>
            <div className="text-xs text-slate-700">
              <span className="font-bold">{change.action}</span>
              {change.details && <span className="text-slate-500"> - {change.details}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}