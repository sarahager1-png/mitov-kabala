import React from 'react';
import { Input } from '@/components/ui/input.jsx';
import { Settings } from 'lucide-react';

export default function DynamicFieldsSection({ fields, values, onChange }) {
  const handleFieldChange = (fieldName, value) => {
    onChange(fieldName, value);
  };

  if (!fields || fields.length === 0) {
    return null;
  }

  return (
    <section className="bg-gradient-to-br from-white to-slate-50/30 rounded-2xl shadow-lg border-t-4 border-slate-600 p-6 hover:shadow-xl transition-shadow">
      <h3 className="font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-700 to-gray-700 mb-6 border-b-2 border-slate-100 pb-3 flex items-center gap-2 text-xl">
        <div className="bg-gradient-to-br from-slate-600 to-gray-600 p-2 rounded-lg">
          <Settings className="w-5 h-5 text-white" />
        </div>
        שדות נוספים
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map(field => {
          const value = values[field.fieldName] || '';

          switch (field.fieldType) {
            case 'text':
              return (
                <div key={field.id}>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                    {field.label}
                    {field.isRequired && ' *'}
                  </label>
                  <Input
                    type="text"
                    value={value}
                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.isRequired}
                  />
                </div>
              );

            case 'number':
              return (
                <div key={field.id}>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                    {field.label}
                    {field.isRequired && ' *'}
                  </label>
                  <Input
                    type="number"
                    value={value}
                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.isRequired}
                  />
                </div>
              );

            case 'email':
              return (
                <div key={field.id}>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                    {field.label}
                    {field.isRequired && ' *'}
                  </label>
                  <Input
                    type="email"
                    value={value}
                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.isRequired}
                  />
                </div>
              );

            case 'textarea':
              return (
                <div key={field.id} className="col-span-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                    {field.label}
                    {field.isRequired && ' *'}
                  </label>
                  <textarea
                    value={value}
                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                    placeholder={field.placeholder}
                    required={field.isRequired}
                    className="w-full border border-slate-200 rounded-lg py-2 px-3 focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 outline-none resize-none h-24"
                  />
                </div>
              );

            case 'select':
              return (
                <div key={field.id}>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                    {field.label}
                    {field.isRequired && ' *'}
                  </label>
                  <select
                    value={value}
                    onChange={(e) => handleFieldChange(field.fieldName, e.target.value)}
                    required={field.isRequired}
                    className="w-full border border-slate-200 rounded-lg py-2 px-3 focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 outline-none"
                  >
                    <option value="">{field.placeholder || 'בחר אפשרות'}</option>
                    {field.options?.map((opt, idx) => (
                      <option key={idx} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              );

            case 'checkbox':
              return (
                <div key={field.id} className="col-span-1 md:col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                    {field.label}
                    {field.isRequired && ' *'}
                  </label>
                  <div className="space-y-2">
                    {field.options?.map((opt, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`${field.fieldName}-${idx}`}
                          value={opt}
                          checked={Array.isArray(value) && value.includes(opt)}
                          onChange={(e) => {
                            const arr = Array.isArray(value) ? value : [];
                            if (e.target.checked) {
                              handleFieldChange(field.fieldName, [...arr, opt]);
                            } else {
                              handleFieldChange(
                                field.fieldName,
                                arr.filter(v => v !== opt)
                              );
                            }
                          }}
                          className="w-4 h-4 rounded border-slate-300"
                        />
                        <label
                          htmlFor={`${field.fieldName}-${idx}`}
                          className="text-sm text-slate-700 cursor-pointer"
                        >
                          {opt}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              );

            case 'file':
              return (
                <div key={field.id}>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                    {field.label}
                    {field.isRequired && ' *'}
                  </label>
                  <input
                    type="file"
                    onChange={(e) =>
                      handleFieldChange(field.fieldName, e.target.files?.[0] || null)
                    }
                    required={field.isRequired}
                    className="w-full border border-slate-200 rounded-lg py-2 px-3 focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 outline-none"
                  />
                </div>
              );

            default:
              return null;
          }
        })}
      </div>
    </section>
  );
}