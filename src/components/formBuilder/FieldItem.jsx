import React from 'react';

export default function FieldItem({ field, onEdit, onDelete, onToggle }) {
  return (
    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
      <div>
        <p className="font-bold text-slate-800">{field.label}</p>
        <p className="text-xs text-slate-500">{field.fieldType}</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onToggle(field.id)}
          className="text-sm text-slate-600 hover:text-slate-800"
        >
          {field.isActive ? 'מוקי' : 'מוסתר'}
        </button>
        <button
          onClick={() => onEdit(field)}
          className="px-3 py-1 text-sm bg-blue-900 text-white rounded hover:bg-blue-800"
        >
          ערוך
        </button>
        <button
          onClick={() => onDelete(field.id)}
          className="px-3 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-700"
        >
          מחק
        </button>
      </div>
    </div>
  );
}