import React from 'react';

export default function SliderInput({ 
  label, 
  value, 
  onChange, 
  min = 0, 
  max = 100,
  maxPoints = null,
  highlight = false,
  italic = false
}) {
  const displayLabel = maxPoints ? `${label} (${maxPoints})` : label;
  
  return (
    <div className="flex flex-col gap-2">
      <label className={`flex justify-between font-bold text-sm ${highlight ? 'text-blue-900' : italic ? 'italic text-slate-600' : 'text-slate-700'}`}>
        <span>{displayLabel}</span>
        <span className={`font-black ${highlight ? 'text-blue-900' : 'text-blue-800'}`}>
          {value}
        </span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-900
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-blue-900
          [&::-webkit-slider-thumb]:border-2
          [&::-webkit-slider-thumb]:border-white
          [&::-webkit-slider-thumb]:shadow-md
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-110"
      />
    </div>
  );
}