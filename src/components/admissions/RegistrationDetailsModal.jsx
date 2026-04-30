import React, { useState } from 'react';
import { X, Upload, FileText, Download, Trash2, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export default function RegistrationDetailsModal({ registration, isOpen, onClose }) {
  const [uploading, setUploading] = useState(false);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async (fileUrl) => {
      const updatedFiles = registration.certificateFiles.filter(f => f !== fileUrl);
      await base44.entities.Registration.update(registration.id, {
        certificateFiles: updatedFiles
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      toast.success('קובץ נמחק');
    }
  });

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadPromises = files.map(async (file) => {
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} גדול מדי (מקסימום 10MB)`);
          return null;
        }
        
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        return file_url;
      });

      const uploadedUrls = (await Promise.all(uploadPromises)).filter(Boolean);
      
      if (uploadedUrls.length > 0) {
        const updatedFiles = [...(registration.certificateFiles || []), ...uploadedUrls];
        await base44.entities.Registration.update(registration.id, {
          certificateFiles: updatedFiles
        });
        
        queryClient.invalidateQueries({ queryKey: ['registrations'] });
        toast.success(`${uploadedUrls.length} קבצים הועלו בהצלחה`);
      }
    } catch (error) {
      toast.error('שגיאה בהעלאת קבצים');
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  if (!isOpen || !registration) return null;

  const maskEmail = (email) => {
    if (!email) return '';
    const [username, domain] = email.split('@');
    if (username.length <= 2) return email;
    return `${username.substring(0, 2)}${'*'.repeat(Math.min(username.length - 2, 5))}@${domain}`;
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4">
      <div className="bg-white max-w-3xl w-full rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-6 text-white flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">{registration.studentName}</h2>
            <p className="text-blue-200 text-sm mt-1">
              {registration.status === 'draft' ? '📝 רישום ראשוני' : '✅ רישום מושלם'}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-grow">
          {/* Basic Info */}
          <div className="bg-slate-50 rounded-xl p-4 mb-6">
            <h3 className="font-bold text-slate-800 mb-3 text-sm">📋 פרטים בסיסיים</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-500 text-xs">דוא"ל:</span>
                <p className="font-medium text-slate-700">{maskEmail(registration.studentEmail)}</p>
              </div>
              {registration.parentPhone && (
                <div>
                  <span className="text-slate-500 text-xs">טלפון:</span>
                  <p className="font-medium text-slate-700">{registration.parentPhone}</p>
                </div>
              )}
              {registration.prevSchool && (
                <div>
                  <span className="text-slate-500 text-xs">מוסד קודם:</span>
                  <p className="font-medium text-slate-700">{registration.prevSchool}</p>
                </div>
              )}
              <div>
                <span className="text-slate-500 text-xs">ציון כולל:</span>
                <p className="font-black text-lg text-blue-900">{registration.totalScore || 0}/100</p>
              </div>
            </div>
          </div>

          {/* Files Section */}
          <div className="bg-white border-2 border-slate-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4" />
                קבצים ומסמכים ({registration.certificateFiles?.length || 0})
              </h3>
              <label className="cursor-pointer">
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  disabled={uploading}
                />
                <div className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-black transition disabled:opacity-50">
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      מעלה...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      העלה קבצים
                    </>
                  )}
                </div>
              </label>
            </div>

            {registration.certificateFiles && registration.certificateFiles.length > 0 ? (
              <div className="space-y-2">
                {registration.certificateFiles.map((fileUrl, idx) => {
                  const fileName = fileUrl.split('/').pop().split('?')[0] || `קובץ ${idx + 1}`;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-slate-50 p-3 rounded-lg border border-slate-200 hover:shadow-md transition"
                    >
                      <div className="flex items-center gap-3 flex-grow">
                        <FileText className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium text-slate-700 truncate">
                          {decodeURIComponent(fileName)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <a
                          href={fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 p-2 hover:bg-blue-50 rounded transition"
                          title="הורד קובץ"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          onClick={() => {
                            if (confirm('האם למחוק קובץ זה?')) {
                              deleteMutation.mutate(fileUrl);
                            }
                          }}
                          className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition"
                          title="מחק קובץ"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">אין קבצים עדיין</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 p-4 flex justify-end border-t">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg font-bold transition"
          >
            סגור
          </button>
        </div>
      </div>
    </div>
  );
}