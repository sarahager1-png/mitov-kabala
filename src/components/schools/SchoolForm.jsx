import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import { Upload, X } from 'lucide-react';
import { toast } from 'sonner';

export default function SchoolForm({ school, onSubmit, isLoading, onCancel }) {
  const [formData, setFormData] = useState(school || {
    name: '',
    email: '',
    phone: '',
    principal: '',
    address: '',
    city: '',
    logoUrl: ''
  });
  
  const [isUploading, setIsUploading] = useState(false);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('הקובץ גדול מדי (מקסימום 5MB)');
      return;
    }

    setIsUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFormData({ ...formData, logoUrl: file_url });
      toast.success('הלוגו הועלה בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהעלאת הלוגו');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('שם בית הספר הוא חובה');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
          שם בית הספר *
        </label>
        <Input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="שם בית הספר"
          required
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
          דוא"ל
        </label>
        <Input
          type="email"
          value={formData.email || ''}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="school@example.com"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
          טלפון
        </label>
        <Input
          type="tel"
          value={formData.phone || ''}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="02-1234567"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
          שם המנהל/ת
        </label>
        <Input
          type="text"
          value={formData.principal || ''}
          onChange={(e) => setFormData({ ...formData, principal: e.target.value })}
          placeholder="שם המנהל/ת"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
          כתובת
        </label>
        <Input
          type="text"
          value={formData.address || ''}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          placeholder="כתובת הבית ספר"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
          עיר
        </label>
        <Input
          type="text"
          value={formData.city || ''}
          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
          placeholder="עיר"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
          לוגו בית הספר
        </label>
        {formData.logoUrl ? (
          <div className="relative w-full">
            <img 
              src={formData.logoUrl} 
              alt="לוגו בית הספר" 
              className="w-full h-32 object-contain bg-slate-50 rounded-lg border border-slate-200 p-2"
            />
            <button
              type="button"
              onClick={() => setFormData({ ...formData, logoUrl: '' })}
              className="absolute top-2 left-2 bg-red-500 text-white p-1 rounded hover:bg-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 cursor-pointer hover:bg-slate-100 transition">
            <div className="text-center">
              <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600">העלה לוגו</p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              disabled={isUploading}
              className="hidden"
            />
          </label>
        )}
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-slate-300 rounded-lg font-bold text-slate-600 hover:bg-slate-50 transition"
        >
          ביטול
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 px-4 py-2 bg-blue-900 text-white rounded-lg font-bold hover:bg-black transition disabled:opacity-50"
        >
          {isLoading ? 'שומר...' : 'שמור'}
        </button>
      </div>
    </form>
  );
}