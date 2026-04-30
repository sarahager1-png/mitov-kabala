import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Mail, Settings, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function SchoolCommunicationSettings() {
  const queryClient = useQueryClient();
  
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const isAdmin = currentUser?.role === 'admin';

  const { data: userSchools = [] } = useQuery({
    queryKey: ['userSchools'],
    queryFn: () => base44.entities.School.list()
  });

  const [selectedSchool, setSelectedSchool] = useState(null);
  const [formData, setFormData] = useState({
    communicationSettings: {
      preferredChannel: 'email',
      whatsappNumber: '',
      enableAutomatedNotifications: true,
      notificationTemplates: {
        accepted: '',
        rejected: '',
        waitlisted: '',
        conditional: ''
      }
    },
    admissionCriteria: {
      passingScore: 65,
      applicationDeadline: '',
      customCriteria: []
    }
  });

  useEffect(() => {
    if (userSchools.length > 0 && !selectedSchool) {
      setSelectedSchool(userSchools[0]);
    }
  }, [userSchools, selectedSchool]);

  // Load school data
  useEffect(() => {
    if (selectedSchool) {
      setFormData({
        communicationSettings: selectedSchool.communicationSettings || {
          preferredChannel: 'email',
          whatsappNumber: '',
          enableAutomatedNotifications: true,
          notificationTemplates: {
            accepted: '',
            rejected: '',
            waitlisted: '',
            conditional: ''
          }
        },
        admissionCriteria: selectedSchool.admissionCriteria || {
          passingScore: 65,
          applicationDeadline: '',
          customCriteria: []
        }
      });
    }
  }, [selectedSchool]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.School.update(selectedSchool.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userSchools'] });
      toast.success('הגדרות נשמרו בהצלחה');
    },
    onError: (error) => {
      toast.error('שגיאה בשמירה: ' + error.message);
    }
  });

  const handleSave = () => {
    if (!isAdmin) {
      toast.error('רק מנהלים יכולים לערוך הגדרות');
      return;
    }

    saveMutation.mutate({
      communicationSettings: formData.communicationSettings,
      admissionCriteria: formData.admissionCriteria
    });
  };

  const updateCommunicationSetting = (field, value) => {
    setFormData(prev => ({
      ...prev,
      communicationSettings: {
        ...prev.communicationSettings,
        [field]: value
      }
    }));
  };

  const updateTemplate = (templateType, value) => {
    setFormData(prev => ({
      ...prev,
      communicationSettings: {
        ...prev.communicationSettings,
        notificationTemplates: {
          ...prev.communicationSettings.notificationTemplates,
          [templateType]: value
        }
      }
    }));
  };

  const updateAdmissionCriteria = (field, value) => {
    setFormData(prev => ({
      ...prev,
      admissionCriteria: {
        ...prev.admissionCriteria,
        [field]: value
      }
    }));
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <p className="text-xl font-bold text-slate-700">גישה למנהלים בלבד</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf7] p-6" dir="rtl">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-8 rounded-2xl shadow-lg mb-8">
          <div className="flex items-center gap-4">
            <Settings className="w-10 h-10" />
            <div>
              <h1 className="text-3xl font-black">הגדרות תקשורת</h1>
              <p className="text-blue-100 mt-1">הגדר ערוצי תקשורת ותבניות הודעות לכל החלטה</p>
            </div>
          </div>
          <Link 
            to={createPageUrl('Admissions')}
            className="inline-block mt-6 bg-white text-blue-900 px-4 py-2 rounded-lg font-bold hover:bg-blue-50 transition"
          >
            ← חזור להקבלות
          </Link>
        </header>

        {/* School Selector */}
        {userSchools.length > 1 && (
          <div className="mb-8 flex gap-2 flex-wrap">
            {userSchools.map(school => (
              <button
                key={school.id}
                onClick={() => setSelectedSchool(school)}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  selectedSchool?.id === school.id
                    ? 'bg-blue-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {school.name}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-6">
          {/* Communication Channel Settings */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <MessageCircle className="w-6 h-6 text-blue-900" />
              <h2 className="text-2xl font-black text-slate-800">ערוץ התקשורת</h2>
            </div>

            <div className="space-y-6">
              {/* Preferred Channel */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-3">
                  בחרי ערוץ תקשורת מעדיף
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-3 p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-blue-900 transition">
                    <input
                      type="radio"
                      name="channel"
                      value="email"
                      checked={formData.communicationSettings.preferredChannel === 'email'}
                      onChange={(e) => updateCommunicationSetting('preferredChannel', e.target.value)}
                      className="w-5 h-5"
                    />
                    <div>
                      <div className="font-bold">📧 מייל</div>
                      <div className="text-xs text-slate-500">שליחה דרך מייל</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-green-900 transition">
                    <input
                      type="radio"
                      name="channel"
                      value="whatsapp"
                      checked={formData.communicationSettings.preferredChannel === 'whatsapp'}
                      onChange={(e) => updateCommunicationSetting('preferredChannel', e.target.value)}
                      className="w-5 h-5"
                    />
                    <div>
                      <div className="font-bold">💬 WhatsApp</div>
                      <div className="text-xs text-slate-500">שליחה דרך וואצאפ</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* WhatsApp Number */}
              {formData.communicationSettings.preferredChannel === 'whatsapp' && (
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    מספר WhatsApp Business
                  </label>
                  <input
                    type="tel"
                    value={formData.communicationSettings.whatsappNumber}
                    onChange={(e) => updateCommunicationSetting('whatsappNumber', e.target.value)}
                    placeholder="+972501234567"
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-green-900"
                  />
                  <p className="text-xs text-slate-500 mt-2">⚠️ דרוש חשבון Twilio מחובר עם Account SID ו-Auth Token</p>
                </div>
              )}

              {/* Enable Automated Notifications */}
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                <input
                  type="checkbox"
                  checked={formData.communicationSettings.enableAutomatedNotifications}
                  onChange={(e) => updateCommunicationSetting('enableAutomatedNotifications', e.target.checked)}
                  className="w-5 h-5"
                />
                <div>
                  <div className="font-bold text-slate-800">הפעל הודעות אוטומטיות</div>
                  <div className="text-sm text-slate-600">שלח הודעות באופן אוטומטי כאשר משנים החלטה על הקבלה</div>
                </div>
              </div>
            </div>
          </div>

          {/* Notification Templates */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-800 mb-6">📝 תבניות הודעות</h2>
            
            <div className="space-y-4">
              {/* Accepted Template */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  ✅ תבנית הודעה להתקבלה
                </label>
                <textarea
                  value={formData.communicationSettings.notificationTemplates.accepted}
                  onChange={(e) => updateTemplate('accepted', e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-green-900 min-h-[80px]"
                  placeholder="שלום {{studentName}}, ברכות! התקבלת ל{{schoolName}}..."
                />
                <p className="text-xs text-slate-500 mt-1">משתנים: {{studentName}}, {{schoolName}}, {{totalScore}}</p>
              </div>

              {/* Rejected Template */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  ❌ תבנית הודעה לדחייה
                </label>
                <textarea
                  value={formData.communicationSettings.notificationTemplates.rejected}
                  onChange={(e) => updateTemplate('rejected', e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-red-900 min-h-[80px]"
                  placeholder="שלום {{studentName}}, תודה על הגשת הבקשה..."
                />
                <p className="text-xs text-slate-500 mt-1">משתנים: {{studentName}}, {{schoolName}}, {{totalScore}}</p>
              </div>

              {/* Waitlisted Template */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  ⏳ תבנית הודעה לרשימת המתנה
                </label>
                <textarea
                  value={formData.communicationSettings.notificationTemplates.waitlisted}
                  onChange={(e) => updateTemplate('waitlisted', e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-amber-900 min-h-[80px]"
                  placeholder="שלום {{studentName}}, אתך ברשימת המתנה שלנו..."
                />
                <p className="text-xs text-slate-500 mt-1">משתנים: {{studentName}}, {{schoolName}}, {{totalScore}}</p>
              </div>

              {/* Conditional Template */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  ⚠️ תבנית הודעה לתנאית
                </label>
                <textarea
                  value={formData.communicationSettings.notificationTemplates.conditional}
                  onChange={(e) => updateTemplate('conditional', e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-purple-900 min-h-[80px]"
                  placeholder="שלום {{studentName}}, התקבלת על תנאי..."
                />
                <p className="text-xs text-slate-500 mt-1">משתנים: {{studentName}}, {{schoolName}}, {{totalScore}}</p>
              </div>
            </div>
          </div>

          {/* Admission Criteria */}
          <div className="bg-white rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-black text-slate-800 mb-6">🎯 קריטריונים למקבלה</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  ציון מינימום להתקבלה
                </label>
                <input
                  type="number"
                  value={formData.admissionCriteria.passingScore}
                  onChange={(e) => updateAdmissionCriteria('passingScore', parseInt(e.target.value))}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  תאריך סיום הגשות
                </label>
                <input
                  type="date"
                  value={formData.admissionCriteria.applicationDeadline}
                  onChange={(e) => updateAdmissionCriteria('applicationDeadline', e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
                />
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="w-full bg-blue-900 hover:bg-black text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-3 transition disabled:opacity-50"
          >
            <Save className="w-5 h-5" />
            {saveMutation.isPending ? 'שומר...' : 'שמור הגדרות'}
          </button>
        </div>
      </div>
    </div>
  );
}