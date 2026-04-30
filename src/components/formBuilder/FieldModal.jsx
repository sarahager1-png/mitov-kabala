import React, { useState } from 'react';
import { Input } from '@/components/ui/input.jsx';

export default function FieldModal({ field, onSubmit, isLoading, onClose }) {
  const [formData, setFormData] = useState(field || {
    fieldName: '',
    label: '',
    fieldType: 'text',
    placeholder: '',
    isRequired: false,
    options: []
  });

  const [optionInput, setOptionInput] = useState('');

  const handleAddOption = () => {
    if (optionInput.trim()) {
      setFormData({
        ...formData,
        options: [...(formData.options || []), optionInput]
      });
      setOptionInput('');
    }
  };

  const handleRemoveOption = (idx) => {
    setFormData({
      ...formData,
      options: formData.options.filter((_, i) => i !== idx)
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.label.trim()) {
      alert('תווית השדה חובה');
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-blue-900">
            {field ? 'ערוך שדה' : 'שדה חדש'}
          </h2>
          <button onClick={onClose} className="text-slate-400 text-2xl">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Label */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              תווית השדה *
            </label>
            <Input
              value={formData.label}
              onChange={(e) => setFormData({ ...formData, label: e.target.value })}
              placeholder="לדוגמה: שם המשפחה"
              required
            />
          </div>

          {/* Field Type */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              סוג שדה *
            </label>
            <select
              value={formData.fieldType}
              onChange={(e) => setFormData({ ...formData, fieldType: e.target.value })}
              className="w-full border border-slate-200 rounded-lg py-2 px-3 focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 outline-none"
            >
              <option value="text">טקסט</option>
              <option value="number">מספר</option>
              <option value="email">דוא"ל</option>
              <option value="textarea">אזור טקסט</option>
              <option value="select">בחירה</option>
              <option value="checkbox">סימון</option>
              <option value="file">העלאת קובץ</option>
            </select>
          </div>

          {/* Placeholder */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
              טקסט הדוגמה
            </label>
            <Input
              value={formData.placeholder}
              onChange={(e) => setFormData({ ...formData, placeholder: e.target.value })}
              placeholder="לדוגמה: הזן שם..."
            />
          </div>

          {/* Is Required */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isRequired"
              checked={formData.isRequired}
              onChange={(e) => setFormData({ ...formData, isRequired: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300"
            />
            <label htmlFor="isRequired" className="font-bold text-slate-700 cursor-pointer">
              שדה חובה
            </label>
          </div>

          {/* Options for select/checkbox */}
          {(formData.fieldType === 'select' || formData.fieldType === 'checkbox') && (
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                אפשרויות
              </label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={optionInput}
                  onChange={(e) => setOptionInput(e.target.value)}
                  placeholder="הזן אפשרות..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddOption())}
                />
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="px-4 py-2 bg-slate-100 rounded-lg font-bold text-slate-700 hover:bg-slate-200"
                >
                  +
                </button>
              </div>
              <div className="space-y-2">
                {formData.options?.map((opt, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-slate-50 p-2 rounded">
                    <span className="text-slate-700">{opt}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="text-red-600 hover:text-red-800"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-50"
            >
              ביטול
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 px-4 py-2 bg-blue-900 text-white rounded-lg font-bold hover:bg-black disabled:opacity-50"
            >
              {isLoading ? 'שומר...' : 'שמור'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}