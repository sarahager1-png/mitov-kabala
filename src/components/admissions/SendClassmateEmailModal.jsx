import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function SendClassmateEmailModal({ isOpen, onClose, registration, schoolName, currentUser, schoolLogo }) {
  const [customMessage, setCustomMessage] = useState('');
  const [useTemplate, setUseTemplate] = useState(true);
  const queryClient = useQueryClient();

  const getDefaultMessage = () => {
    const selectionLink = `${window.location.origin}/pages/SelectClassmates?registrationId=${registration?.id}&schoolId=${registration?.schoolId}&studentName=${registration?.studentName}&studentEmail=${registration?.studentEmail}`;
    
    return `שלום ${registration?.studentName},\n\nכבר בדקנו את הבקשה שלך והכנו אותך להסתיידות בכיתה שלנו.\n\nעכשיו בואי תבחרי את חברותיך! אנחנו רוצים שתרגישי בנוחות עם החברות בכיתה.\n\nאנא בחרי עד 3 חברות שאת רוצה שיהיו איתך בכיתה, דרך הקישור הבא:\n${selectionLink}\n\nלשאלות או בעיות טכניות, צרי קשר עם משרד הקבלה.`;
  };

  React.useEffect(() => {
    if (useTemplate) {
      setCustomMessage(getDefaultMessage());
    }
  }, [isOpen]);

  const sendMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('sendClassmateSelectionEmail', {
        registrationId: registration.id,
        schoolId: registration.schoolId,
        studentName: registration.studentName,
        studentEmail: registration.studentEmail,
        customMessage: customMessage,
        senderName: currentUser?.full_name || 'מנהלת בית הספר'
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      toast.success('מייל בחירת חברות נשלח בהצלחה');
      onClose();
      setCustomMessage('');
    },
    onError: (error) => {
      toast.error('שגיאה: ' + error.message);
    }
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-2xl w-full rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-purple-900 text-white p-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">שליחת מייל בחירת חברות</h2>
            <p className="text-sm mt-1 opacity-90">{registration?.studentName}</p>
          </div>
          <button onClick={onClose} className="hover:opacity-70">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-6">
          {/* Student Info */}
          <div className="bg-slate-50 p-4 rounded-lg">
            <p className="text-sm text-slate-600">שם התלמידה</p>
            <p className="font-bold text-lg text-slate-800">{registration.studentName}</p>
          </div>

          {/* Template Toggle */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={useTemplate}
                onChange={() => {
                  setUseTemplate(true);
                  setCustomMessage(getDefaultMessage());
                }}
                className="w-4 h-4"
              />
              <span className="text-sm font-bold text-slate-700">השתמשי בנוסחה מוכנה</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={!useTemplate}
                onChange={() => setUseTemplate(false)}
                className="w-4 h-4"
              />
              <span className="text-sm font-bold text-slate-700">כתבי הודעה משלך</span>
            </label>
          </div>

          {/* Message Editor */}
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">
              {useTemplate ? 'נוסחה מוכנה' : 'הודעה מותאמת אישית'}
            </label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="כתבי את ההודעה שלך כאן..."
              className="w-full h-48 border border-slate-300 rounded-xl p-4 font-medium text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-purple-900"
            />
            <p className="text-xs text-slate-500 mt-2">
              הקישור לבחירת חברות יתווסף אוטומטית לנוסחה המוכנה
            </p>
          </div>

          {/* Preview */}
          <div>
            <p className="text-sm font-bold text-slate-700 mb-2">תצוגה מקדימה של המייל:</p>
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 min-h-40 space-y-4">
              {schoolLogo && (
                <img 
                  src={schoolLogo} 
                  alt="לוגו" 
                  className="h-16 object-contain"
                  onError={(e) => e.target.style.display = 'none'}
                />
              )}
              <div className="text-sm text-slate-700 whitespace-pre-wrap">
                {customMessage || '(ההודעה שלך תופיע כאן)'}
                {customMessage && (
                  <>
                    {'\n\n'}
                    <p className="border-t border-slate-300 pt-4 mt-4">
                      בברכה,{'\n'}
                      {currentUser?.full_name || 'מנהלת בית הספר'}{'\n'}
                      {schoolName}
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-slate-300 rounded-lg font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              ביטול
            </button>
            <button
              onClick={() => sendMutation.mutate()}
              disabled={!customMessage.trim() || sendMutation.isPending}
              className="px-6 py-2 bg-purple-900 text-white rounded-lg font-bold hover:bg-black transition disabled:opacity-50 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              שלחי מייל
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}