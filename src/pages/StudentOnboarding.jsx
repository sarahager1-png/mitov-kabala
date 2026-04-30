import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  CheckCircle, 
  Upload, 
  Users, 
  FileText, 
  Calendar,
  MapPin,
  GraduationCap,
  Sparkles,
  Heart,
  BookOpen,
  Clock,
  Trophy,
  Star
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function StudentOnboarding() {
  const [registrationId, setRegistrationId] = useState('');
  const [schoolId, setSchoolId] = useState('');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [showSurvey, setShowSurvey] = useState(false);
  const [surveyData, setSurveyData] = useState({
    favoriteSubject: '',
    learningStyle: '',
    extracurricular: [],
    goals: '',
    specialNeeds: '',
    parentExpectations: ''
  });
  
  const queryClient = useQueryClient();

  // Parse URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setRegistrationId(params.get('registrationId') || '');
    setSchoolId(params.get('schoolId') || '');
  }, []);

  // Fetch registration
  const { data: registration } = useQuery({
    queryKey: ['registration', registrationId],
    queryFn: async () => {
      if (!registrationId) return null;
      const regs = await base44.entities.Registration.filter({ id: registrationId });
      return regs[0];
    },
    enabled: !!registrationId
  });

  // Fetch school
  const { data: school } = useQuery({
    queryKey: ['school', schoolId],
    queryFn: async () => {
      if (!schoolId) return null;
      const schools = await base44.entities.School.filter({ id: schoolId });
      return schools[0];
    },
    enabled: !!schoolId
  });

  // Fetch onboarding info
  const { data: onboardingInfo } = useQuery({
    queryKey: ['onboardingInfo', registrationId],
    queryFn: async () => {
      if (!registrationId) return null;
      const infos = await base44.entities.OnboardingInfo.filter({ registrationId });
      return infos[0];
    },
    enabled: !!registrationId
  });

  // Create onboarding info if doesn't exist
  useEffect(() => {
    if (registration && !onboardingInfo && registrationId && schoolId) {
      base44.entities.OnboardingInfo.create({
        schoolId,
        registrationId,
        studentName: registration.studentName,
        studentEmail: registration.studentEmail,
        additionalDocuments: [],
        completedSteps: {
          documentsUploaded: false,
          friendsSelected: false,
          surveyCompleted: false
        }
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ['onboardingInfo'] });
      });
    }
  }, [registration, onboardingInfo, registrationId, schoolId]);

  // Upload document
  const handleDocUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploadingDoc(true);
    try {
      const uploadedDocs = [];
      
      for (const file of files) {
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} גדול מדי (מקסימום 10MB)`);
          continue;
        }

        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        uploadedDocs.push({
          name: file.name,
          url: file_url,
          uploadedAt: new Date().toISOString()
        });
      }

      const currentDocs = onboardingInfo?.additionalDocuments || [];
      await base44.entities.OnboardingInfo.update(onboardingInfo.id, {
        additionalDocuments: [...currentDocs, ...uploadedDocs],
        completedSteps: {
          ...onboardingInfo?.completedSteps,
          documentsUploaded: true
        }
      });

      queryClient.invalidateQueries({ queryKey: ['onboardingInfo'] });
      toast.success('מסמכים הועלו בהצלחה!');
    } catch (error) {
      toast.error('שגיאה בהעלאת המסמכים');
    } finally {
      setUploadingDoc(false);
    }
  };

  // Submit survey
  const submitSurveyMutation = useMutation({
    mutationFn: async () => {
      if (!surveyData.favoriteSubject || !surveyData.learningStyle) {
        throw new Error('נא למלא את כל השדות החובה');
      }

      await base44.entities.OnboardingInfo.update(onboardingInfo.id, {
        survey: surveyData,
        completedSteps: {
          ...onboardingInfo?.completedSteps,
          surveyCompleted: true
        }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboardingInfo'] });
      toast.success('השאלון נשמר בהצלחה!');
      setShowSurvey(false);
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const completedSteps = onboardingInfo?.completedSteps || {};
  const progress = Object.values(completedSteps).filter(Boolean).length;
  const totalSteps = 3;

  if (!registration || !school) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-blue-900 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600">טוען...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-5xl mx-auto">
        {/* Welcome Header */}
        <div className="bg-gradient-to-br from-blue-900 to-purple-900 rounded-3xl shadow-2xl p-8 md:p-12 mb-8 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10">
            <div className="absolute top-10 right-10 w-32 h-32 bg-white rounded-full"></div>
            <div className="absolute bottom-10 left-10 w-24 h-24 bg-white rounded-full"></div>
            <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-white rounded-full"></div>
          </div>
          
          <div className="relative z-10">
            {school.logoUrl && (
              <img 
                src={school.logoUrl} 
                alt="לוגו" 
                className="h-20 mx-auto mb-6 object-contain"
              />
            )}
            <h1 className="text-4xl md:text-5xl font-black mb-4">
              ברוכה הבאה, {registration.studentName}! 🎉
            </h1>
            <p className="text-xl md:text-2xl mb-6 opacity-90">
              התקבלת ל{school.name}
            </p>
            <div className="inline-block bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full">
              <p className="text-sm font-bold">
                השלמת {progress} מתוך {totalSteps} שלבי הקליטה
              </p>
              <div className="w-full bg-white/30 rounded-full h-2 mt-2">
                <div 
                  className="bg-white h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(progress / totalSteps) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Welcome Letter */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 border-t-4 border-blue-900">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-blue-900" />
            </div>
            <h2 className="text-2xl font-black text-slate-800">מכתב קבלה</h2>
          </div>
          
          <div className="prose prose-slate max-w-none">
            <p className="text-lg leading-relaxed text-slate-700">
              יקרה {registration.studentName},
            </p>
            <p className="text-lg leading-relaxed text-slate-700">
              אנו שמחים לבשר לך כי התקבלת ל{school.name}! 
              זוהי התחלה של מסע חינוכי מרגש ומשמעותי.
            </p>
            <p className="text-lg leading-relaxed text-slate-700">
              בבית הספר שלנו תמצאי סביבה תומכת, מורים מסורים, וחוויות למידה ייחודיות שיעזרו לך לפתח את הכישורים והערכים שלך.
            </p>
            <p className="text-lg leading-relaxed text-slate-700">
              נשמח שתשלימי את שלבי הקליטה המפורטים מטה, כדי שנוכל להכין עבורך את השנה הטובה ביותר.
            </p>
            <p className="text-lg leading-relaxed text-slate-700 font-bold">
              ברוכה הבאה למשפחת {school.name}! 💙
            </p>
            <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-slate-600">בברכה,</p>
              <p className="font-bold text-blue-900">{school.principal || 'הנהלת בית הספר'}</p>
            </div>
          </div>
        </div>

        {/* Onboarding Steps */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Upload Documents */}
          <div className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition ${
            completedSteps.documentsUploaded ? 'border-green-500' : 'border-slate-200'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  completedSteps.documentsUploaded ? 'bg-green-100' : 'bg-blue-100'
                }`}>
                  {completedSteps.documentsUploaded ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <Upload className="w-6 h-6 text-blue-900" />
                  )}
                </div>
                <h3 className="font-bold text-slate-800">העלאת מסמכים</h3>
              </div>
            </div>
            
            <p className="text-sm text-slate-600 mb-4">
              העלאי תעודת סוף שנה, אישור חיסונים, ומסמכים רלוונטיים נוספים
            </p>

            {onboardingInfo?.additionalDocuments?.length > 0 && (
              <div className="mb-4 space-y-2">
                {onboardingInfo.additionalDocuments.map((doc, idx) => (
                  <div key={idx} className="text-xs bg-slate-50 p-2 rounded flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400" />
                    <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline flex-1">
                      {doc.name}
                    </a>
                  </div>
                ))}
              </div>
            )}

            <label className="block">
              <input
                type="file"
                multiple
                onChange={handleDocUpload}
                disabled={uploadingDoc}
                className="hidden"
              />
              <div className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition ${
                uploadingDoc ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-900 hover:bg-blue-50'
              }`}>
                <Upload className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                <p className="text-sm font-bold text-slate-700">
                  {uploadingDoc ? 'מעלה...' : 'לחצי להעלאת קבצים'}
                </p>
                <p className="text-xs text-slate-500 mt-1">PDF, JPG, PNG (עד 10MB)</p>
              </div>
            </label>
          </div>

          {/* Select Friends */}
          <div className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition ${
            completedSteps.friendsSelected ? 'border-green-500' : 'border-slate-200'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  completedSteps.friendsSelected ? 'bg-green-100' : 'bg-pink-100'
                }`}>
                  {completedSteps.friendsSelected ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <Heart className="w-6 h-6 text-pink-600" />
                  )}
                </div>
                <h3 className="font-bold text-slate-800">בחירת חברות</h3>
              </div>
            </div>
            
            <p className="text-sm text-slate-600 mb-4">
              בחרי 3 חברות שתרצי שיהיו איתך בכיתה
            </p>

            <Link
              to={`${createPageUrl('SelectClassmates')}?schoolId=${schoolId}&registrationId=${registrationId}&studentName=${registration.studentName}&studentEmail=${registration.studentEmail}`}
              className="block w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-bold py-3 rounded-lg text-center transition"
            >
              {completedSteps.friendsSelected ? 'עדכני בחירה' : 'בואי נבחר! 💕'}
            </Link>
          </div>

          {/* Survey */}
          <div className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition ${
            completedSteps.surveyCompleted ? 'border-green-500' : 'border-slate-200'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  completedSteps.surveyCompleted ? 'bg-green-100' : 'bg-purple-100'
                }`}>
                  {completedSteps.surveyCompleted ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <FileText className="w-6 h-6 text-purple-600" />
                  )}
                </div>
                <h3 className="font-bold text-slate-800">שאלון היכרות</h3>
              </div>
            </div>
            
            <p className="text-sm text-slate-600 mb-4">
              עזרי לנו להכיר אותך טוב יותר לפני תחילת השנה
            </p>

            <button
              onClick={() => setShowSurvey(true)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition"
            >
              {completedSteps.surveyCompleted ? 'עדכני שאלון' : 'מלאי שאלון 📝'}
            </button>
          </div>
        </div>

        {/* School Info */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Important Info */}
          <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-2xl shadow-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-6">
              <Sparkles className="w-6 h-6" />
              <h3 className="text-xl font-bold">מידע חשוב</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-bold mb-1">תחילת שנת הלימודים</p>
                  <p className="text-sm text-blue-100">1 בספטמבר 2026</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-bold mb-1">שעות פעילות</p>
                  <p className="text-sm text-blue-100">ראשון-חמישי: 8:00-16:00<br/>שישי: 8:00-13:00</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-1 flex-shrink-0" />
                <div>
                  <p className="font-bold mb-1">כתובת</p>
                  <p className="text-sm text-blue-100">{school.address || 'ראי פרטים נוספים במייל'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Activities */}
          <div className="bg-gradient-to-br from-purple-900 to-pink-900 rounded-2xl shadow-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-6">
              <Trophy className="w-6 h-6" />
              <h3 className="text-xl font-bold">פעילויות העשרה</h3>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4" />
                <span className="text-sm">חוגי אומנות ויצירה</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4" />
                <span className="text-sm">ספורט ותנועה</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4" />
                <span className="text-sm">מדעים וטכנולוגיה</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4" />
                <span className="text-sm">מוזיקה ומקהלה</span>
              </div>
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4" />
                <span className="text-sm">חסד ומתנדבות</span>
              </div>
            </div>
          </div>
        </div>

        {/* Survey Modal */}
        {showSurvey && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-8">
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 rounded-t-3xl text-white">
                <h2 className="text-2xl font-bold">שאלון היכרות 📝</h2>
                <p className="text-sm opacity-90 mt-1">עזרי לנו להכיר אותך טוב יותר!</p>
              </div>

              <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <div>
                  <label className="block font-bold text-slate-800 mb-2">מה המקצוע האהוב עלייך? *</label>
                  <input
                    type="text"
                    value={surveyData.favoriteSubject}
                    onChange={(e) => setSurveyData({...surveyData, favoriteSubject: e.target.value})}
                    placeholder="למשל: מתמטיקה, ספרות, אומנות..."
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-2">איך את הכי אוהבת ללמוד? *</label>
                  <select
                    value={surveyData.learningStyle}
                    onChange={(e) => setSurveyData({...surveyData, learningStyle: e.target.value})}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">בחרי...</option>
                    <option value="visual">חזותי - תמונות ודיאגרמות</option>
                    <option value="auditory">שמיעתי - הקשבה והרצאות</option>
                    <option value="kinesthetic">קינסטטי - פעילות מעשית</option>
                    <option value="reading">קריאה וכתיבה</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-2">פעילויות חוץ לימודיות שמעניינות אותך</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['ספורט', 'אומנות', 'מוזיקה', 'מחול', 'התנדבות', 'מדע', 'כתיבה', 'תיאטרון'].map(activity => (
                      <label key={activity} className="flex items-center gap-2 p-2 border rounded-lg hover:bg-slate-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={surveyData.extracurricular.includes(activity)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSurveyData({...surveyData, extracurricular: [...surveyData.extracurricular, activity]});
                            } else {
                              setSurveyData({...surveyData, extracurricular: surveyData.extracurricular.filter(a => a !== activity)});
                            }
                          }}
                          className="rounded"
                        />
                        <span className="text-sm">{activity}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-2">מה המטרות שלך לשנה הבאה?</label>
                  <textarea
                    value={surveyData.goals}
                    onChange={(e) => setSurveyData({...surveyData, goals: e.target.value})}
                    placeholder="שתפי אותנו במטרות האישיות שלך..."
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-2">האם יש משהו שחשוב שנדע? (צרכים מיוחדים, רגישויות)</label>
                  <textarea
                    value={surveyData.specialNeeds}
                    onChange={(e) => setSurveyData({...surveyData, specialNeeds: e.target.value})}
                    placeholder="אופציונלי - מידע שיעזור לנו לתמוך בך טוב יותר"
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-2">מה ההורים מצפים מהשנה הקרובה?</label>
                  <textarea
                    value={surveyData.parentExpectations}
                    onChange={(e) => setSurveyData({...surveyData, parentExpectations: e.target.value})}
                    placeholder="מה חשוב להורים שלך?"
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
                  />
                </div>
              </div>

              <div className="p-6 border-t flex gap-3 justify-end">
                <button
                  onClick={() => setShowSurvey(false)}
                  className="px-6 py-3 border-2 border-slate-300 rounded-lg font-bold hover:bg-slate-50 transition"
                >
                  ביטול
                </button>
                <button
                  onClick={() => submitSurveyMutation.mutate()}
                  disabled={submitSurveyMutation.isPending}
                  className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-bold hover:from-purple-700 hover:to-pink-700 transition disabled:opacity-50"
                >
                  {submitSurveyMutation.isPending ? 'שומר...' : 'שמור שאלון'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}