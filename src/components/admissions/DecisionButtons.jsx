import React from 'react';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

export default function DecisionButtons({ selectedDecision, onDecisionChange }) {
  const decisions = [
    { 
      key: 'התקבלה', 
      label: 'התקבלה',
      icon: CheckCircle,
      colors: 'text-green-700 hover:bg-green-50 border-green-200',
      activeColors: 'bg-green-50 border-green-500 ring-2 ring-green-500'
    },
    { 
      key: 'על תנאי', 
      label: 'על תנאי',
      icon: AlertTriangle,
      colors: 'text-amber-700 hover:bg-amber-50 border-amber-200',
      activeColors: 'bg-amber-50 border-amber-500 ring-2 ring-amber-500'
    },
    { 
      key: 'לא התקבלה', 
      label: 'לא התקבלה',
      icon: XCircle,
      colors: 'text-red-700 hover:bg-red-50 border-red-200',
      activeColors: 'bg-red-50 border-red-500 ring-2 ring-red-500'
    }
  ];

  return (
    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-sm">
      <h4 className="text-base font-black text-slate-700 uppercase mb-4 text-center tracking-widest">
        החלטה ניהולית
      </h4>
      <div className="flex gap-2">
        {decisions.map((decision) => {
          const Icon = decision.icon;
          const isActive = selectedDecision === decision.key;
          
          return (
            <button
              key={decision.key}
              onClick={() => onDecisionChange(decision.key)}
              className={`flex-1 py-3 rounded-xl text-xs font-bold shadow-sm border-2 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-1 ${
                isActive ? decision.activeColors : `bg-white ${decision.colors}`
              }`}
            >
              <Icon className="w-4 h-4" />
              {decision.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}