import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { X, Send } from 'lucide-react';
import { toast } from 'sonner';

export default function SendDecisionEmailModal({ isOpen, onClose, registration, schoolName, currentUser, schoolLogo }) {
  const [customMessage, setCustomMessage] = useState('');
  const [useTemplate, setUseTemplate] = useState(true);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const queryClient = useQueryClient();

  // Fetch email templates
  const { data: templates = [] } = useQuery({
    queryKey: ['emailTemplates', registration?.decision],
    queryFn: async () => {
      if (!registration?.decision) return [];
      const decisionTypeMap = {
        'התקבלה': 'accepted',
        'על תנאי': 'conditional',
        'נדחתה': 'rejected'
      };
      const type = decisionTypeMap[registration.decision];
      if (!type) return [];
      return await base44.entities.EmailTemplate.filter({ type, isActive: true });
    },
    enabled: isOpen && !!registration?.decision
  });

  const getDefaultMessage = (decision) => {
    switch (decision) {
      case 'התקבלה':
        return `שלום ${registration?.studentName},\n\nאנחנו שמחים להודיע לך כי קבלת אישור להסתיידות בתיכוןנו!\n\nאנחנו מאמינים כי תהיי תלמידה יקרה ובעלת תרומה משמעותית לקהילת בית הספר.\n\nשלח אנא את הטופס של בחירת חברות כדי להשתיים עם החברות שלך בכיתה.`;
      case 'על תנאי':
        return `שלום ${registration?.studentName},\n\nהחלטנו לקבל אותך בהתניה.\n\nנחכה להשלמת הדרישות שהועלו בהערכה שלך.\n\nנא צור קשר עם משרד בחירות כדי להבין את הדרישות המדוקדקות.`;
      case 'נדחתה':
        return `שלום ${registration?.studentName},\n\nתודה רבה על עניינך בביה"ס שלנו.\n\nלאחר שיקול דעת זהיר, החלטנו שהתוכנית שלנו לא מתאימה לצרכים שלך בעת זו.\n\nאנחנו מעודדים אותך לחפש את המקום הנכון שיענה לך הטוב ביותר.`;
      default:
        return '';
    }
  };

  const getDecisionColor = (decision) => {
    switch (decision) {
      case 'התקבלה':
        return 'bg-green-900';
      case 'על תנאי':
        return 'bg-amber-900';
      case 'נדחתה':
        return 'bg-red-900';
      default:
        return 'bg-blue-900';
    }
  };

  const sendMutation = useMutation({
    mutationFn: async () => {
      const response = await base44.functions.invoke('sendAdmissionDecisionEmail', {
        registrationId: registration.id,
        studentName: registration.studentName,
        studentEmail: registration.studentEmail,
        decision: registration.decision,
        schoolName: schoolName,
        schoolId: registration.schoolId,
        customMessage: customMessage,
        senderName: currentUser?.full_name || 'מנהלת בית הספר'
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['registrations'] });
      toast.success('המייל נשלח בהצלחה');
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
        <div className={`${getDecisionColor(registration?.decision)} text-white p-6 flex justify-between items-center`}>
          <div>
            <h2 className="text-2xl font-bold">שליחת מייל - {registration?.decision}</h2>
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

          {/* Template Selection */}
          {templates.length > 0 && (
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                בחרי תבנית מייל
              </label>
              <select
                value={selectedTemplateId}
                onChange={(e) => {
                  const templateId = e.target.value;
                  setSelectedTemplateId(templateId);
                  if (templateId) {
                    const template = templates.find(t => t.id === templateId);
                    if (template) {
                      let message = template.body;
                      message = message.replace(/\{\{studentName\}\}/g, registration?.studentName || '');
                      message = message.replace(/\{\{schoolName\}\}/g, schoolName || '');
                      message = message.replace(/\{\{totalScore\}\}/g, registration?.totalScore || '');
                      setCustomMessage(message);
                    }
                  } else {
                    setCustomMessage(getDefaultMessage(registration?.decision));
                  }
                }}
                className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
              >
                <option value="">נוסחה ברירת מחדל</option>
                {templates.map(template => (
                  <option key={template.id} value={template.id}>{template.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Template Toggle */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                checked={useTemplate}
                onChange={() => {
                  setUseTemplate(true);
                  if (selectedTemplateId) {
                    const template = templates.find(t => t.id === selectedTemplateId);
                    if (template) {
                      let message = template.body;
                      message = message.replace(/\{\{studentName\}\}/g, registration?.studentName || '');
                      message = message.replace(/\{\{schoolName\}\}/g, schoolName || '');
                      message = message.replace(/\{\{totalScore\}\}/g, registration?.totalScore || '');
                      setCustomMessage(message);
                    }
                  } else {
                    setCustomMessage(getDefaultMessage(registration?.decision));
                  }
                }}
                className="w-4 h-4"
              />
              <span className="text-sm font-bold text-slate-700">השתמשי בנוסחה</span>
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
              placeholder="כתבי את ההודעה שלך כאן... (הודעה זו תישלח לתלמידה)"
              className="w-full h-48 border border-slate-300 rounded-xl p-4 font-medium text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-900"
            />
            <p className="text-xs text-slate-500 mt-2">
              חתימת המוסד תתווסף אוטומטית בסוף ההודעה
            </p>
          </div>

          {/* Preview */}
          <div>
            <p className="text-sm font-bold text-slate-700 mb-2">תצוגה מקדימה של המייל:</p>
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 min-h-40 space-y-4">
              {registration?.schoolId && (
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
              className="px-6 py-2 bg-blue-900 text-white rounded-lg font-bold hover:bg-black transition disabled:opacity-50 flex items-center gap-2"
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