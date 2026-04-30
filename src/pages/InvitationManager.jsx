import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Mail, Send, History, Check, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function InvitationManager() {
  const [parentEmail, setParentEmail] = useState('');
  const [studentName, setStudentName] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: userSchools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  const { data: invitations = [] } = useQuery({
    queryKey: ['invitations'],
    queryFn: async () => {
      if (!userSchools.length) return [];
      const allInvitations = [];
      for (const school of userSchools) {
        const schoolInvitations = await base44.entities.InvitationHistory.filter(
          { schoolId: school.id },
          '-created_date'
        );
        allInvitations.push(...schoolInvitations);
      }
      return allInvitations.sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));
    },
    enabled: userSchools.length > 0
  });

  const sendInvitationMutation = useMutation({
    mutationFn: async (data) => {
      const appUrl = window.location.origin;
      const schoolId = userSchools[0]?.id;
      const schoolName = userSchools[0]?.name;

      return await base44.functions.invoke('sendInvitationEmail', {
        parentEmail: data.parentEmail,
        parentName: data.parentName || 'הורה יקר/ה',
        schoolId,
        schoolName,
        studentName: data.studentName,
        appUrl
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['invitations'] });
      toast.success('ההזמנה נשלחה בהצלחה! ✓');
      setParentEmail('');
      setStudentName('');
    },
    onError: (error) => {
      toast.error(`שגיאה בשליחה: ${error.message}`);
    }
  });

  const isAdmin = currentUser?.role === 'admin';

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6" dir="rtl">
        <div className="max-w-md mx-auto bg-red-50 border-2 border-red-200 rounded-xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-red-900 font-bold">רק מנהלים יכולים לגשת לדף זה</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6" dir="rtl">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-green-50 p-3 rounded-xl">
              <Mail className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">ניהול זימונים לרישום</h1>
              <p className="text-slate-500 text-sm mt-0.5">שלח הזמנות למילוי טופס הרישום</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Send Invitation Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-6">
              <h2 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                <Send className="w-5 h-5 text-green-600" />
                שלח הזמנה
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    כתובת מייל <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="parent@example.com"
                    className="w-full border-2 border-slate-200 rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    שם התלמידה (אופציונלי)
                  </label>
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="שם התלמידה"
                    className="w-full border-2 border-slate-200 rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-green-600 focus:border-transparent"
                  />
                </div>

                <button
                  onClick={() => {
                    if (!parentEmail.trim()) {
                      toast.error('אנא הזיני כתובת מייל');
                      return;
                    }
                    sendInvitationMutation.mutate({
                      parentEmail: parentEmail.trim(),
                      studentName: studentName.trim()
                    });
                  }}
                  disabled={sendInvitationMutation.isPending || !parentEmail.trim()}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-300 text-white px-4 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition"
                >
                  {sendInvitationMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      שולח...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      שלח הזמנה
                    </>
                  )}
                </button>

                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition"
                >
                  <History className="w-4 h-4" />
                  היסטוריה
                </button>
              </div>
            </div>
          </div>

          {/* History or Stats */}
          <div className="lg:col-span-2">
            {!showHistory ? (
              // Stats
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200 p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-bold text-green-900 uppercase tracking-wide mb-2">הזמנות שנשלחו בהצלחה</p>
                      <p className="text-4xl font-black text-green-600">
                        {invitations.filter(i => i.status === 'sent').length}
                      </p>
                    </div>
                    <div className="bg-white p-3 rounded-xl">
                      <Check className="w-8 h-8 text-green-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl border-2 border-red-200 p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-bold text-red-900 uppercase tracking-wide mb-2">הזמנות שנכשלו</p>
                      <p className="text-4xl font-black text-red-600">
                        {invitations.filter(i => i.status === 'failed').length}
                      </p>
                    </div>
                    <div className="bg-white p-3 rounded-xl">
                      <AlertCircle className="w-8 h-8 text-red-600" />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <h3 className="font-bold text-lg text-slate-800 mb-4">הזמנות אחרונות</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {invitations.slice(0, 5).map((invite, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-lg border ${
                          invite.status === 'sent'
                            ? 'bg-green-50 border-green-200'
                            : 'bg-red-50 border-red-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-grow">
                            <p className="font-bold text-sm text-slate-800">{invite.parentEmail}</p>
                            {invite.studentName && (
                              <p className="text-xs text-slate-600 mt-0.5">👤 {invite.studentName}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {invite.status === 'sent' ? (
                              <Check className="w-4 h-4 text-green-600" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-600" />
                            )}
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                          {new Date(invite.sentAt).toLocaleDateString('he-IL', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              // Full History
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-bold text-lg text-slate-800 mb-4">היסטוריה מלאה</h3>
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {invitations.length === 0 ? (
                    <p className="text-slate-500 text-center py-8">אין הזמנות עדיין</p>
                  ) : (
                    invitations.map((invite, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-lg border ${
                          invite.status === 'sent'
                            ? 'bg-green-50 border-green-200'
                            : 'bg-red-50 border-red-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex-grow">
                            <p className="font-bold text-slate-800">{invite.parentEmail}</p>
                            {invite.studentName && (
                              <p className="text-sm text-slate-600 mt-1">👤 {invite.studentName}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {invite.status === 'sent' ? (
                              <Check className="w-5 h-5 text-green-600" />
                            ) : (
                              <AlertCircle className="w-5 h-5 text-red-600" />
                            )}
                            <span className={`text-xs font-bold px-2 py-1 rounded ${
                              invite.status === 'sent'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {invite.status === 'sent' ? 'נשלח' : 'נכשל'}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500">
                          {new Date(invite.sentAt).toLocaleDateString('he-IL', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        {invite.errorMessage && (
                          <p className="text-xs text-red-700 mt-2 font-mono">{invite.errorMessage}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}