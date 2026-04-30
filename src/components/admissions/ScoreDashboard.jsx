import React, { useState } from 'react';
import SendDecisionEmailModal from './SendDecisionEmailModal';
import SendClassmateEmailModal from './SendClassmateEmailModal';
import SendByLawsEmailModal from './SendByLawsEmailModal';
import SendCommitmentFormModal from './SendCommitmentFormModal';
import { Mail, Settings, X, MessageCircle, BarChart3 } from 'lucide-react';
import { Save, Printer } from 'lucide-react';
import GaugeChart from './GaugeChart';
import DecisionButtons from './DecisionButtons';
import RecommendationsPanel from './RecommendationsPanel';
import HistoryModal from './HistoryModal';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function ScoreDashboard({
  studentName,
  totalScore,
  passThreshold,
  selectedDecision,
  onDecisionChange,
  grades,
  suitability,
  bonuses,
  onSave,
  isSaving,
  registration,
  schoolName,
  currentUser,
  schoolLogo,
  schoolId,
  registrations,
  onThresholdChange
}) {
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isClassmateModalOpen, setIsClassmateModalOpen] = useState(false);
  const [isByLawsModalOpen, setIsByLawsModalOpen] = useState(false);
  const [isCommitmentModalOpen, setIsCommitmentModalOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [tempSchoolName, setTempSchoolName] = useState(schoolName || 'בית הספר');
  const [tempLogoUrl, setTempLogoUrl] = useState(schoolLogo || '');

  const [waLink, setWaLink] = useState(null);
  const [isGeneratingWaLink, setIsGeneratingWaLink] = useState(false);
  const [secondInterviewLetter, setSecondInterviewLetter] = useState('');
  const highThreshold = passThreshold + 20;

  let statusText = 'מנתח...';
  let statusColor = 'bg-blue-900';

  if (totalScore >= highThreshold) {
    statusText = 'התאמה גבוהה';
    statusColor = 'bg-green-600';
  } else if (totalScore >= passThreshold) {
    statusText = 'עוברת סף';
    statusColor = 'bg-blue-900';
  } else {
    statusText = 'נדרש בירור';
    statusColor = 'bg-red-600';
  }

  const currentDate = new Date().toLocaleDateString('he-IL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="bg-white rounded-2xl p-8 shadow-xl border-t-8 border-blue-900 sticky top-6 space-y-4">
            {/* Header with Buttons */}
            <div className="flex gap-2 mb-4">
              <button
          onClick={() => setIsSettingsOpen(true)}
          className="flex-1 bg-slate-200/80 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-2 shadow-sm text-xs">

                <Settings className="w-4 h-4" />
                הגדרות
              </button>
              <button
          onClick={() => setIsHistoryOpen(true)}
          className="flex-1 bg-slate-200/80 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-2 shadow-sm text-xs">

                <BarChart3 className="w-4 h-4" />
                מאגר נתונים
              </button>
            </div>

            {/* Send Confirmation Email Button */}
            <button
              onClick={async () => {
                if (!registration?.studentEmail) {
                  toast.error('אין מייל למועמדת');
                  return;
                }
                try {
                  toast.info('שולח מייל אישור...');
                  const response = await base44.functions.invoke('sendApplicationConfirmation', {
                    studentName: registration?.studentName,
                    studentEmail: registration?.studentEmail,
                    schoolName,
                    schoolId: registration?.schoolId,
                    prevSchool: registration?.prevSchool
                  });
                  if (response?.data?.success) {
                    toast.success('מייל אישור נשלח בהצלחה');
                  }
                } catch (error) {
                  console.error('Error:', error);
                  toast.error('שגיאה בשליחה');
                }
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-2 shadow-md text-sm mb-2">
              <Mail className="w-4 h-4" />
              שלח מייל אישור רישום
            </button>

            {/* Send Interview Email Button */}
            <button
              onClick={async () => {
                if (!registration?.interviewDate) {
                  toast.error('אנא הגדר תאריך ראיון קודם');
                  return;
                }
                if (!registration?.studentEmail) {
                  toast.error('אין מייל למועמדת');
                  return;
                }
                try {
                  toast.info('שולח הודעת ראיון...');
                  const response = await base44.functions.invoke('sendInterviewScheduleEmail', {
                    studentName: registration?.studentName,
                    studentEmail: registration?.studentEmail,
                    parentName: registration?.parentName,
                    interviewDate: registration.interviewDate,
                    schoolName
                  });
                  if (response?.data?.success) {
                    toast.success('הודעת ראיון נשלחה בהצלחה');
                  }
                } catch (error) {
                  console.error('Error:', error);
                  toast.error('שגיאה בשליחה');
                }
              }}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-2 shadow-md text-sm mb-4">
              <Mail className="w-4 h-4" />
              שלח הודעת ראיון
            </button>

            {/* Student Name */}
            <div className="text-center">
              <div className="text-2xl font-black text-blue-900 mb-1 min-h-[2rem] italic">
                {studentName || 'שם התלמידה...'}
              </div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                {currentDate}
              </span>
            </div>

      {/* Gauge Chart */}
      <GaugeChart
        score={totalScore}
        passThreshold={passThreshold} />


      {/* Status Badge */}
      <div className="text-center mt-4 mb-6">
        <span className={`inline-block px-8 py-2 rounded-full font-bold text-white text-xs shadow-md uppercase tracking-widest ${statusColor}`}>
          {statusText}
        </span>
        
        {/* Critical Warning if spiritual/behavior/bylaws < 10 */}
        {(suitability.spiritual < 10 || suitability.behavior < 10 || suitability.bylaws < 10) &&
        <div className="mt-4 bg-red-50 border-2 border-red-500 rounded-xl p-4">
            <div className="flex items-center gap-2 justify-center mb-2">
              <span className="text-3xl">🛑</span>
              <p className="font-black text-red-800 text-sm">אזהרה קריטית</p>
            </div>
            <p className="text-xs text-red-700 font-bold text-center mb-2">
              קושי ב{[
            suitability.spiritual < 10 && 'רוחניות',
            suitability.behavior < 10 && 'התנהגות',
            suitability.bylaws < 10 && 'תקנון'].
            filter(Boolean).join(' + ')}
            </p>
            <p className="text-xs text-red-700 font-bold text-center">
              {!bonuses.chabad ?
            "לא למדה בחב\"ד = דחייה לפי מדיניות המוסד" :
            "בוגרת חב\"ד - ניתן לשקול על תנאי עם בירור מעמיק"}
            </p>
          </div>
        }
      </div>

      {/* Decision Buttons */}
      <div className="mb-6">
        <DecisionButtons
          selectedDecision={selectedDecision}
          onDecisionChange={onDecisionChange} />

      </div>

      {/* Quote - Gray */}
      <div className="mb-3 bg-gradient-to-l from-slate-700 via-slate-800 to-slate-700 rounded-lg p-3 shadow text-white relative overflow-hidden border border-slate-600">
        <div className="relative z-10">
          <p className="text-[11px] leading-tight font-medium text-slate-100 italic drop-shadow">
            "בעניין קבלת תלמידות לסמינר, יש להדגיש שהמדובר בנפש מישראל ויש למצוא את הדרך איך שכל הבנות יוכלו להתקבל."
          </p>
          <p className="text-[9px] text-slate-300 font-bold mt-1">— כ"ק הרבי נשיא דורנו</p>
        </div>
      </div>

      {/* Quote - Gray */}
      <div className="mb-6 bg-gradient-to-l from-slate-700 via-slate-800 to-slate-700 rounded-lg p-3 shadow text-white relative overflow-hidden border border-slate-600">
        <div className="relative z-10">
          <p className="text-[11px] leading-tight font-medium text-slate-100 italic drop-shadow">
            "מאשר אני קבלת מכתבכם מיום הבהיר ח"י אלול, ומובן שגרמה לי שמחה רבה הידיעה שנתקבלו תלמידות חדשות."
          </p>
          <p className="text-[9px] text-slate-300 font-bold">— כ"ק הרבי נשיא דורנו</p>
        </div>
      </div>

      {/* Score Breakdown */}
      <div className="mb-6 bg-slate-50 rounded-xl p-4 space-y-3">
        <p className="text-xs font-bold text-slate-600 uppercase">פירוט הציון</p>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center">
            <span className="text-slate-600">ציונים אקדמיים</span>
            <span className="font-bold text-blue-900">
              {Math.round((grades.chassidut + grades.english + grades.math + grades.expression) / 400 * 20)}/20
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">מדדי התאמה</span>
            <span className="font-bold text-blue-900">
              {suitability.spiritual + suitability.behavior + suitability.bylaws +
              suitability.social + suitability.academicFunc + suitability.background +
              suitability.extra + suitability.test}/91
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">בונוסים</span>
            <span className="font-bold text-blue-900">
              {(bonuses.chabad ? 20 : 0) + (bonuses.city ? 5 : 0) + (bonuses.chassidicOrg ? 5 : 0)}/30
            </span>
          </div>

          <div className="border-t-2 border-slate-300 pt-2 flex justify-between items-center">
            <span className="font-bold text-slate-700">סה"כ</span>
            <span className="font-black text-lg text-blue-900">{totalScore}/100</span>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="mb-6">
        <RecommendationsPanel
          grades={grades}
          suitability={suitability}
          bonuses={bonuses}
          totalScore={totalScore}
          passThreshold={passThreshold}
          certificateFiles={registration?.certificateFiles || []}
          schoolId={schoolId} />

      </div>



      {/* Action Buttons */}
      <div className="space-y-2">
        <button
          onClick={onSave}
          disabled={isSaving}
          className="w-full bg-blue-900 hover:bg-black text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-3 transition transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100">

          <Save className="w-5 h-5" />
          {isSaving ? 'שומר...' : 'שמירה במאגר המוסדי'}
        </button>

        <button
          onClick={() => {
            if (window.confirm('האם את בטוחה שברצונך לנקות את כל הטופס?')) {
              window.location.reload();
            }
          }}
          className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 rounded-xl transition flex items-center justify-center gap-2">

          <X className="w-4 h-4" />
          נקה טופס
        </button>
        
        {selectedDecision && ['התקבלה', 'על תנאי', 'לא התקבלה'].includes(selectedDecision) &&
        <div className="space-y-2">
            <button
            onClick={() => setIsEmailModalOpen(true)}
            className={`w-full text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 ${
            selectedDecision === 'התקבלה' ? 'bg-green-600 hover:bg-green-700' :
            selectedDecision === 'על תנאי' ? 'bg-amber-600 hover:bg-amber-700' :
            'bg-red-600 hover:bg-red-700'}`
            }>

              <Mail className="w-4 h-4" />
              שלחי מייל החלטה
            </button>

            <button
            onClick={async () => {
              setIsGeneratingWaLink(true);
              try {
                const result = await base44.functions.invoke('updateAdmissionStatus', {
                  registrationId: registration.id,
                  decision: selectedDecision,
                  schoolId,
                  totalScore
                });
                if (result.data.waLink) {
                  setWaLink(result.data.waLink);
                  toast.success('קישור WhatsApp נוצר');
                } else {
                  toast.info('הודעה נשלחה');
                }
              } catch (error) {
                toast.error('שגיאה בהעלאה');
              } finally {
                setIsGeneratingWaLink(false);
              }
            }}
            disabled={isGeneratingWaLink}
            className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50">

              <MessageCircle className="w-4 h-4" />
              {isGeneratingWaLink ? 'יוצר קישור...' : 'קישור WhatsApp'}
            </button>

            {waLink &&
          <div className="bg-green-50 border-2 border-green-200 rounded-lg p-3 space-y-2">
                <p className="text-xs font-bold text-green-900">✅ קישור wa.me מוכן:</p>
                <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-green-600 text-white px-3 py-2 rounded text-center text-sm font-bold hover:bg-green-700 transition truncate">

                  לחצי לשליחה ב-WhatsApp
                </a>
                <button
              onClick={() => {
                navigator.clipboard.writeText(waLink);
                toast.success('קישור הועתק');
              }}
              className="w-full text-xs bg-slate-200 text-slate-700 px-2 py-1 rounded font-bold hover:bg-slate-300">

                  העתק קישור
                </button>
              </div>
          }
          </div>
        }

        {selectedDecision === 'על תנאי' &&
        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 space-y-3">
            <label className="block text-sm font-bold text-amber-900">
              📝 ניסוח המכתב (יישלח בדוא"ל)
            </label>
            <textarea
            value={secondInterviewLetter}
            onChange={(e) => setSecondInterviewLetter(e.target.value)}
            placeholder="כתבי את הניסוח של המכתב הזימון לראיון נוסף..."
            className="w-full border-2 border-amber-200 rounded-lg px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-600 h-24 resize-none" />

            <button
            onClick={async () => {
              if (!secondInterviewLetter.trim()) {
                toast.error('אנא הזיני ניסוח למכתב');
                return;
              }
              try {
                await base44.functions.invoke('sendSecondInterviewEmail', {
                  studentName: registration.studentName,
                  studentEmail: registration.studentEmail,
                  parentName: registration.parentName,
                  schoolName: schoolName,
                  letterContent: secondInterviewLetter
                });
                toast.success('מייל זימון לראיון נוסף נשלח');
                setSecondInterviewLetter('');
              } catch (error) {
                toast.error('שגיאה בשליחה');
              }
            }}
            className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md">

              <Mail className="w-4 h-4" />
              שלחי מייל זימון לראיון נוסף
            </button>
          </div>
        }

        {selectedDecision === 'התקבלה' &&
        <div className="bg-slate-50 border-2 border-slate-200 rounded-xl p-4 space-y-2">
            <p className="text-xs font-bold text-slate-600 mb-3">📧 שליחת מיילים לתלמידה:</p>
            <button
            onClick={() => setIsClassmateModalOpen(true)}
            className="w-full bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md">

              <Mail className="w-5 h-5" />
              שלחי מייל בחירת חברות
            </button>

            <button
            onClick={() => setIsByLawsModalOpen(true)}
            className="w-full bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md">

              <Mail className="w-5 h-5" />
              שלחי תקנון
            </button>

            <button
            onClick={() => setIsCommitmentModalOpen(true)}
            className="w-full bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 shadow-md">

              <Mail className="w-5 h-5" />
              שלחי טופס התחייבות
            </button>
          </div>
        }
        
        <button
          onClick={() => window.print()}
          className="w-full bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold py-2 rounded-xl border border-slate-200 transition text-xs flex items-center justify-center gap-2">

          <Printer className="w-4 h-4" />
          הדפס סיכום לתיק
        </button>
      </div>

      {/* Email Modal */}
      <SendDecisionEmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        registration={registration}
        schoolName={schoolName}
        currentUser={currentUser}
        schoolLogo={schoolLogo} />


      {/* Classmate Email Modal */}
      <SendClassmateEmailModal
        isOpen={isClassmateModalOpen}
        onClose={() => setIsClassmateModalOpen(false)}
        registration={registration}
        schoolName={schoolName}
        currentUser={currentUser}
        schoolLogo={schoolLogo} />


      {/* By Laws Email Modal */}
      <SendByLawsEmailModal
        isOpen={isByLawsModalOpen}
        onClose={() => setIsByLawsModalOpen(false)}
        registration={registration}
        schoolName={schoolName}
        currentUser={currentUser}
        schoolLogo={schoolLogo} />


      {/* Commitment Form Email Modal */}
      <SendCommitmentFormModal
        isOpen={isCommitmentModalOpen}
        onClose={() => setIsCommitmentModalOpen(false)}
        registration={registration}
        schoolName={schoolName}
        currentUser={currentUser}
        schoolLogo={schoolLogo} />


      {/* History Modal */}
      <HistoryModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        registrations={registrations || []}
        passThreshold={passThreshold}
        onThresholdChange={onThresholdChange} />


      {/* Settings Modal */}
      {isSettingsOpen &&
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl">
            <div className="bg-blue-900 p-4 text-white flex justify-between items-center border-b">
              <h3 className="font-bold text-lg">הגדרות בית ספר</h3>
              <button onClick={() => setIsSettingsOpen(false)} className="hover:opacity-70">
                <Settings className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">שם בית הספר</label>
                <input
                type="text"
                value={tempSchoolName}
                onChange={(e) => setTempSchoolName(e.target.value)}
                className="w-full border-2 border-blue-200 rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
                placeholder="הזן שם בית ספר" />

              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">URL לוגו בית ספר</label>
                <input
                type="url"
                value={tempLogoUrl}
                onChange={(e) => setTempLogoUrl(e.target.value)}
                className="w-full border-2 border-blue-200 rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
                placeholder="https://example.com/logo.png" />

                {tempLogoUrl &&
              <img
                src={tempLogoUrl}
                alt="preview"
                className="h-12 mt-2 object-contain"
                onError={(e) => e.target.style.display = 'none'} />

              }
              </div>
              <div className="flex gap-2 justify-end pt-4">
                <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-4 py-2 border-2 border-slate-300 rounded-lg font-bold text-slate-700 hover:bg-slate-50">

                  ביטול
                </button>
                <button
                onClick={() => {
                  localStorage.setItem('inst_school_name_final', tempSchoolName);
                  localStorage.setItem('inst_school_logo_url', tempLogoUrl);
                  window.location.reload();
                }}
                className="px-4 py-2 bg-blue-900 text-white rounded-lg font-bold hover:bg-blue-800">

                  שמור
                </button>
              </div>
            </div>
          </div>
        </div>
      }

    </div>);

}