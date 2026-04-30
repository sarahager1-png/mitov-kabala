import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Calendar, User, FileText, CheckCircle, ArrowRight, Heart } from 'lucide-react';
import { format } from 'date-fns';
import InterviewQuestionnaireForm from '@/components/interview/InterviewQuestionnaireForm';

export default function InterviewSession() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const registrationId = searchParams.get('id');
  const queryClient = useQueryClient();

  // Fetch registration
  const { data: registration, isLoading: loadingReg } = useQuery({
    queryKey: ['registration', registrationId],
    queryFn: async () => {
      const allRegs = await base44.entities.Registration.list();
      return allRegs.find(r => r.id === registrationId);
    },
    enabled: !!registrationId
  });

  // Fetch existing questionnaire
  const { data: questionnaire } = useQuery({
    queryKey: ['questionnaire', registrationId],
    queryFn: async () => {
      const all = await base44.entities.InterviewQuestionnaire.filter({
        registrationId
      });
      return all[0] || null;
    },
    enabled: !!registrationId
  });

  // Save questionnaire mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      let savedQuestionnaire;
      
      if (questionnaire) {
        savedQuestionnaire = await base44.entities.InterviewQuestionnaire.update(
          questionnaire.id,
          data
        );
      } else {
        savedQuestionnaire = await base44.entities.InterviewQuestionnaire.create(data);
      }

      // Update registration with all interview results
      await base44.entities.Registration.update(registrationId, {
        applicationStage: 'interviewed',
        totalScore: data.overallScore,
        interviewRecommendation: data.recommendation,
        interviewScores: {
          motivation: data.responses.motivation,
          spiritualConnection: data.responses.spiritualConnection,
          socialSkills: data.responses.socialSkills,
          familySupport: data.responses.familySupport,
          academicPotential: data.responses.academicPotential
        },
        interviewNotes: [
          `המלצה: ${data.recommendation}`,
          `ציון כללי: ${data.overallScore}`,
          data.responses.firstImpression ? `רושם ראשוני: ${data.responses.firstImpression}` : '',
          data.responses.strengths ? `נקודות חוזק: ${data.responses.strengths}` : '',
          data.responses.weaknesses ? `נקודות לשיפור: ${data.responses.weaknesses}` : '',
          data.responses.behaviorConcerns ? `חששות התנהגותיים: ${data.responses.behaviorConcerns}` : '',
          data.responses.specialNeeds ? `צרכים מיוחדים: ${data.responses.specialNeeds}` : '',
          data.responses.parentalExpectations ? `ציפיות הורים: ${data.responses.parentalExpectations}` : '',
          data.responses.studentGoals ? `מטרות התלמידה: ${data.responses.studentGoals}` : '',
          data.responses.additionalNotes ? `הערות נוספות: ${data.responses.additionalNotes}` : ''
        ].filter(Boolean).join('\n\n')
      });

      return savedQuestionnaire;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['questionnaire'] });
      queryClient.invalidateQueries({ queryKey: ['registration'] });
      toast.success('שאלון הראיון נשמר בהצלחה');
    },
    onError: () => {
      toast.error('שגיאה בשמירת השאלון');
    }
  });

  if (!registrationId) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-slate-600 font-bold">לא נמצא מזהה רישום</p>
        </div>
      </div>
    );
  }

  if (loadingReg) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-slate-600 font-bold">טוען נתונים...</p>
        </div>
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-slate-600 font-bold">רישום לא נמצא</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6fb] p-4 md:p-6 overflow-visible" dir="rtl">
      <div className="max-w-6xl mx-auto overflow-visible">

        {/* Header */}
        <div className="bg-gradient-to-l from-indigo-700 via-blue-800 to-slate-900 rounded-2xl shadow-xl p-6 mb-5 text-white">
          <div className="flex items-center gap-4 mb-3">
            <img src="/logo-chabad.png" alt="רשת חינוך חב״ד" className="h-14 w-auto object-contain bg-white rounded-xl p-1.5 shadow" onError={e => e.target.style.display='none'} />
            <div>
              <h1 className="text-2xl font-black">מפגש ראיון</h1>
              <p className="text-blue-200 text-xs font-medium">רשת אהלי יוסף יצחק ליובאוויטש</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-sm">
            <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
              <User className="w-4 h-4 text-blue-200" />
              <span className="font-bold">{registration.studentName}</span>
            </div>
            {registration.interviewDate && (
              <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-1.5">
                <Calendar className="w-4 h-4 text-blue-200" />
                <span>{format(new Date(registration.interviewDate), 'dd/MM/yyyy HH:mm')}</span>
              </div>
            )}
            {questionnaire && (
              <div className="flex items-center gap-2 bg-emerald-500/30 border border-emerald-400/30 rounded-lg px-3 py-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-300" />
                <span className="font-bold text-emerald-200">שאלון הושלם</span>
              </div>
            )}
          </div>
        </div>

        {/* בחירת חברות */}
        <button
          onClick={() => {
            if (!registration?.schoolId || !registration?.id) {
              toast.error('חסרים נתוני תלמידה');
              return;
            }
            const params = new URLSearchParams({
              schoolId: registration.schoolId,
              registrationId: registration.id,
              studentName: registration.studentName || '',
              studentEmail: registration.studentEmail || ''
            });
            window.location.href = `/#/SelectClassmates?${params.toString()}`;
          }}
          className="w-full mb-5 bg-gradient-to-l from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-md shadow-pink-200 text-base"
        >
          <Heart className="w-5 h-5 fill-white" />
          בחירת חברות לכיתה
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* עמודה שמאלית */}
          <div className="lg:col-span-1 space-y-4">

            {/* תמונה */}
            {registration.studentPhoto && (
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-3">
                <img
                  src={registration.studentPhoto}
                  alt={registration.studentName}
                  className="w-full rounded-xl object-cover max-h-52 border border-slate-100"
                />
              </div>
            )}

            {/* ── 1. פרטי התלמידה ── */}
            <div className="bg-white rounded-2xl shadow-sm border-r-4 border-blue-700 overflow-hidden">
              <div className="bg-blue-700 px-4 py-2 flex items-center gap-2">
                <span className="bg-white text-blue-700 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black">1</span>
                <h2 className="text-xs font-black text-white tracking-wide">פרטי התלמידה</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  ['שם מלא', registration.studentName],
                  ['ת.ז.', registration.studentId],
                  ['תאריך לידה', registration.studentBirthDate ? new Date(registration.studentBirthDate).toLocaleDateString('he-IL') : null],
                  ['תאריך לידה עברי', registration.studentBirthDateHebrew],
                  ['נייד', registration.studentPhone ? `${registration.studentPhone}${registration.studentPhoneType ? ` (${{'smart':'חכם','half_touch':"חצי טאצ'",'simple':'פשוט'}[registration.studentPhoneType] || registration.studentPhoneType})` : ''}` : null],
                  ['סינון', registration.studentPhoneFilter],
                  ['מוסד קודם', registration.prevSchool],
                ].filter(([, v]) => v).map(([label, value]) => (
                  <div key={label} className="flex">
                    <div className="w-24 shrink-0 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800 border-l border-slate-100">{label}</div>
                    <div className="flex-1 px-3 py-2 text-xs font-semibold text-slate-800">{value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── 2. פרטי הורים ── */}
            <div className="bg-white rounded-2xl shadow-sm border-r-4 border-violet-700 overflow-hidden">
              <div className="bg-violet-700 px-4 py-2 flex items-center gap-2">
                <span className="bg-white text-violet-700 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black">2</span>
                <h2 className="text-xs font-black text-white tracking-wide">פרטי הורים</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {registration.fatherName && <>
                  <div className="bg-violet-50 px-3 py-1.5">
                    <span className="text-xs font-black text-violet-800">👨 אב</span>
                  </div>
                  {[
                    ['שם', registration.fatherName],
                    ['נייד', registration.fatherPhone ? `${registration.fatherPhone}${registration.fatherWhatsapp ? ' 📱' : ''}` : null],
                    ['עיסוק', registration.fatherOccupation],
                  ].filter(([, v]) => v).map(([label, value]) => (
                    <div key={`f-${label}`} className="flex">
                      <div className="w-24 shrink-0 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800 border-l border-slate-100">{label}</div>
                      <div className="flex-1 px-3 py-2 text-xs font-semibold text-slate-800">{value}</div>
                    </div>
                  ))}
                </>}
                {registration.motherName && <>
                  <div className="bg-violet-50 px-3 py-1.5">
                    <span className="text-xs font-black text-violet-800">👩 אם</span>
                  </div>
                  {[
                    ['שם', registration.motherName],
                    ['נייד', registration.motherPhone ? `${registration.motherPhone}${registration.motherWhatsapp ? ' 📱' : ''}` : null],
                    ['עיסוק', registration.motherOccupation],
                  ].filter(([, v]) => v).map(([label, value]) => (
                    <div key={`m-${label}`} className="flex">
                      <div className="w-24 shrink-0 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800 border-l border-slate-100">{label}</div>
                      <div className="flex-1 px-3 py-2 text-xs font-semibold text-slate-800">{value}</div>
                    </div>
                  ))}
                </>}
                {[
                  ['כתובת', (registration.addressStreet || registration.addressCity) ? [registration.addressStreet, registration.addressNumber, registration.addressCity].filter(Boolean).join(' ') : null],
                  ['דוא"ל', registration.studentEmail],
                ].filter(([, v]) => v).map(([label, value]) => (
                  <div key={label} className="flex">
                    <div className="w-24 shrink-0 bg-violet-50 px-3 py-2 text-xs font-bold text-violet-800 border-l border-slate-100">{label}</div>
                    <div className="flex-1 px-3 py-2 text-xs font-semibold text-slate-800">{value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── 3. פרטים כלליים ── */}
            {(registration.communityStream || registration.rabbi || registration.chabadConnection || registration.registrationReason) && (
              <div className="bg-white rounded-2xl shadow-sm border-r-4 border-teal-700 overflow-hidden">
                <div className="bg-teal-700 px-4 py-2 flex items-center gap-2">
                  <span className="bg-white text-teal-700 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black">3</span>
                  <h2 className="text-xs font-black text-white tracking-wide">פרטים כלליים</h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {[
                    ['זרם', {'chabad':'חב"ד','haredi':'חרדי','national_religious':'דתי לאומי','religious':'דתי','other':registration.communityStreamOther}[registration.communityStream] || registration.communityStream],
                    ['הרב', registration.rabbi],
                    ['קשר לחב"ד', {'very_much':'במידה רבה מאוד','much':'במידה רבה','little':'במידה מועטה','none':'אין קשר','other':'אחר'}[registration.chabadConnection] || registration.chabadConnection],
                    ['השתתפות', {'usually_yes':'בד"כ כן','sometimes':'לפעמים','usually_not':'בדרך כלל לא','never':'בכלל לא','other':'אחר'}[registration.chabadParticipation] || registration.chabadParticipation],
                  ].filter(([, v]) => v).map(([label, value]) => (
                    <div key={label} className="flex">
                      <div className="w-24 shrink-0 bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800 border-l border-slate-100">{label}</div>
                      <div className="flex-1 px-3 py-2 text-xs font-semibold text-slate-800">{value}</div>
                    </div>
                  ))}
                  {registration.registrationReason && (
                    <div className="px-3 py-2 bg-teal-50">
                      <p className="text-xs font-bold text-teal-700 mb-1">סיבת הרישום</p>
                      <p className="text-slate-700 text-xs leading-relaxed">{registration.registrationReason}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── 4. מסמכים ── */}
            <div className="bg-white rounded-2xl shadow-sm border-r-4 border-emerald-700 overflow-hidden">
              <div className="bg-emerald-700 px-4 py-2 flex items-center gap-2">
                <span className="bg-white text-emerald-700 w-5 h-5 rounded-full flex items-center justify-center text-xs font-black">4</span>
                <h2 className="text-xs font-black text-white tracking-wide">מסמכים</h2>
              </div>
              <div className="divide-y divide-slate-100">
                {[
                  ['תעודת מחצית', registration.reportCardFile],
                  ['תעודות 2 שנים', registration.lastTwoYearsReportsFile],
                  ['ת.ז. תלמידה', registration.studentIdFile],
                  ['ת.ז. הורה', registration.parentIdFile],
                  ['דוח מחנכת', registration.teacherReportFile],
                ].filter(([, url]) => url).map(([label, url]) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 hover:bg-emerald-50 transition text-xs font-bold text-emerald-800">
                    <div className="w-24 shrink-0 text-slate-500 font-semibold">{label}</div>
                    <span className="text-emerald-700">📄 פתח</span>
                  </a>
                ))}
                {!registration.reportCardFile && !registration.parentIdFile && !registration.teacherReportFile && (
                  <p className="text-slate-400 text-xs text-center py-3">אין מסמכים</p>
                )}
              </div>
            </div>

          </div>

              {/* Right: Questionnaire Form */}
              <div className="lg:col-span-2 overflow-visible">
                <InterviewQuestionnaireForm
                  registration={registration}
                  existingQuestionnaire={questionnaire}
                  onSave={(data) => saveMutation.mutate(data)}
                />
              </div>
              </div>
              </div>
              </div>
              );
              }