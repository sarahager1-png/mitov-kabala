import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

export default function GaugeChart({ score, maxScore = 100, passThreshold = 65 }) {
  const highThreshold = passThreshold + 20;
  
  let color = '#1e3a8a'; // blue
  if (score >= highThreshold) {
    color = '#16a34a'; // green
  } else if (score < passThreshold) {
    color = '#dc2626'; // red
  }

  const data = [
    { value: score, color: color },
    { value: maxScore - score, color: '#f1f5f9' }
  ];

  return (
    <div className="relative w-full h-56 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="60%"
            startAngle={180}
            endAngle={0}
            innerRadius="75%"
            outerRadius="95%"
            paddingAngle={0}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
        <span 
          className="text-6xl font-black transition-all duration-300"
          style={{ color }}
        >
          {score}
        </span>
        <span className="text-xs text-slate-400 font-bold uppercase tracking-wide">
          מתוך {maxScore}
        </span>
      </div>
    </div>
  );
}