import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation } from '@tanstack/react-query';
import { Send, CheckCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function TeacherReportPublic() {
  const [submitted, setSubmitted] = useState(false);
  const [studentInfo, setStudentInfo] = useState({
    studentName: '',
    studentEmail: '',
    schoolName: '',
    prevSchool: ''
  });

  const [formData, setFormData] = useState({
    teacherName: '',
    teacherEmail: '',
    academicPerformance: '',
    behavior: '',
    socialSkills: '',
    strengths: [],
    areasForGrowth: [],
    specialNeeds: '',
    overallImpression: '',
    recommendation: ''
  });

  const [currentStrength, setCurrentStrength] = useState('');
  const [currentArea, setCurrentArea] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.split('?')[1]);
    setStudentInfo({
      studentName: params.get('student') || '',
      studentEmail: params.get('email') || '',
      schoolName: params.get('school') || '',
      prevSchool: params.get('prevSchool') || ''
    });
  }, []);

  const submitMutation = useMutation({
    mutationFn: async (data) => {
      // Find the registration by student email
      const registrations = await base44.asServiceRole.entities.Registration.filter({
        studentEmail: studentInfo.studentEmail
      });

      if (registrations.length === 0) {
        throw new Error('לא נמצא רישום עבור תלמידה זו');
      }

      const registration = registrations[0];

      // Create teacher report
      await base44.asServiceRole.entities.TeacherReport.create({
        schoolId: registration.schoolId,
        registrationId: registration.id,
        studentName: studentInfo.studentName,
        studentEmail: studentInfo.studentEmail,
        teacherName: data.teacherName,
        teacherEmail: data.teacherEmail,
        previousSchool: studentInfo.prevSchool,
        academicPerformance: data.academicPerformance,
        behavior: data.behavior,
        socialSkills: data.socialSkills,
        strengths: data.strengths,
        areasForGrowth: data.areasForGrowth,
        specialNeeds: data.specialNeeds,
        overallImpression: data.overallImpression,
        recommendation: data.recommendation,
        submittedDate: new Date().toISOString()
      });

      return true;
    },
    onSuccess: () => {
      setSubmitted(true);
      toast.success('הדוח נשלח בהצלחה!');
    },
    onError: (error) => {
      toast.error('שגיאה בשליחת הדוח: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.teacherName || !formData.recommendation) {
      toast.error('נא למלא את כל השדות החובה');
      return;
    }

    submitMutation.mutate(formData);
  };

  const addStrength = () => {
    if (currentStrength.trim()) {
      setFormData({
        ...formData,
        strengths: [...formData.strengths, currentStrength.trim()]
      });
      setCurrentStrength('');
    }
  };

  const removeStrength = (index) => {
    setFormData({
      ...formData,
      strengths: formData.strengths.filter((_, i) => i !== index)
    });
  };

  const addArea = () => {
    if (currentArea.trim()) {
      setFormData({
        ...formData,
        areasForGrowth: [...formData.areasForGrowth, currentArea.trim()]
      });
      setCurrentArea('');
    }
  };

  const removeArea = (index) => {
    setFormData({
      ...formData,
      areasForGrowth: formData.areasForGrowth.filter((_, i) => i !== index)
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">הדוח נשלח בהצלחה!</h2>
            <p className="text-slate-600">
              תודה רבה על הזמן והמידע המפורט.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 py-12" dir="rtl">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-blue-900 to-indigo-900 p-8 text-white">
            <p className="text-sm font-bold mb-3">ב"ה</p>
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-2">📝 דוח מחנכת להדפסה</h1>
              <p className="text-blue-100 mb-4">{studentInfo.schoolName}</p>
              <p className="text-sm text-blue-200">הדפיסי, מלאי ידנית והעלי את הקובץ בטופס הרישום</p>
              <div className="bg-white/20 backdrop-blur-sm rounded-xl px-6 py-3 inline-block">
                <p className="text-lg font-bold">תלמידה: {studentInfo.studentName}</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* Teacher Details */}
            <div className="bg-purple-50 p-5 rounded-xl border-r-4 border-purple-900">
              <h3 className="font-bold text-purple-900 mb-4 flex items-center gap-2">
                <span className="bg-purple-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                פרטי המחנכת
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    שם המחנכת <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.teacherName}
                    onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-purple-900"
                    placeholder="שם מלא"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    דוא"ל המחנכת (אופציונלי)
                  </label>
                  <input
                    type="email"
                    value={formData.teacherEmail}
                    onChange={(e) => setFormData({ ...formData, teacherEmail: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-purple-900"
                    placeholder="email@example.com"
                  />
                </div>
              </div>
            </div>

            {/* Academic & Behavior */}
            <div className="bg-blue-50 p-5 rounded-xl border-r-4 border-blue-900">
              <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                <span className="bg-blue-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                ביצועים אקדמיים והתנהגות
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    ביצועים אקדמיים
                  </label>
                  <textarea
                    value={formData.academicPerformance}
                    onChange={(e) => setFormData({ ...formData, academicPerformance: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900 h-24"
                    placeholder="תאר/י את הביצועים האקדמיים של התלמידה..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    התנהגות בכיתה
                  </label>
                  <textarea
                    value={formData.behavior}
                    onChange={(e) => setFormData({ ...formData, behavior: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900 h-24"
                    placeholder="תאר/י את ההתנהגות והמשמעת..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    כישורים חברתיים
                  </label>
                  <textarea
                    value={formData.socialSkills}
                    onChange={(e) => setFormData({ ...formData, socialSkills: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900 h-24"
                    placeholder="תאר/י את היכולות החברתיות והתקשורתיות..."
                  />
                </div>
              </div>
            </div>

            {/* Strengths & Areas */}
            <div className="bg-green-50 p-5 rounded-xl border-r-4 border-green-900">
              <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2">
                <span className="bg-green-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                נקודות חוזק ותחומים להתפתחות
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    נקודות חוזק
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={currentStrength}
                      onChange={(e) => setCurrentStrength(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addStrength())}
                      className="flex-1 border-2 border-slate-200 rounded-lg px-4 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-green-900"
                      placeholder="הזן נקודת חוזק..."
                    />
                    <button
                      type="button"
                      onClick={addStrength}
                      className="bg-green-900 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-800"
                    >
                      הוסף
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.strengths.map((strength, index) => (
                      <span
                        key={index}
                        className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2"
                      >
                        {strength}
                        <button
                          type="button"
                          onClick={() => removeStrength(index)}
                          className="text-green-600 hover:text-green-800"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    תחומים להתפתחות
                  </label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={currentArea}
                      onChange={(e) => setCurrentArea(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addArea())}
                      className="flex-1 border-2 border-slate-200 rounded-lg px-4 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-green-900"
                      placeholder="הזן תחום להתפתחות..."
                    />
                    <button
                      type="button"
                      onClick={addArea}
                      className="bg-green-900 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-800"
                    >
                      הוסף
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.areasForGrowth.map((area, index) => (
                      <span
                        key={index}
                        className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2"
                      >
                        {area}
                        <button
                          type="button"
                          onClick={() => removeArea(index)}
                          className="text-amber-600 hover:text-amber-800"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Special Needs & Impression */}
            <div className="bg-amber-50 p-5 rounded-xl border-r-4 border-amber-900">
              <h3 className="font-bold text-amber-900 mb-4 flex items-center gap-2">
                <span className="bg-amber-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">4</span>
                צרכים מיוחדים ורושם כללי
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    צרכים מיוחדים או תמיכות נדרשות
                  </label>
                  <textarea
                    value={formData.specialNeeds}
                    onChange={(e) => setFormData({ ...formData, specialNeeds: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-amber-900 h-24"
                    placeholder="האם יש צרכים מיוחדים או תמיכות שהתלמידה זקוקה להן..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    רושם כללי
                  </label>
                  <textarea
                    value={formData.overallImpression}
                    onChange={(e) => setFormData({ ...formData, overallImpression: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-amber-900 h-32"
                    placeholder="הרושם הכללי שלך מהתלמידה..."
                  />
                </div>
              </div>
            </div>

            {/* Recommendation */}
            <div className="bg-indigo-50 p-5 rounded-xl border-r-4 border-indigo-900">
              <h3 className="font-bold text-indigo-900 mb-4 flex items-center gap-2">
                <span className="bg-indigo-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">5</span>
                המלצה <span className="text-red-500">*</span>
              </h3>
              <select
                value={formData.recommendation}
                onChange={(e) => setFormData({ ...formData, recommendation: e.target.value })}
                className="w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-900"
                required
              >
                <option value="">בחר/י המלצה...</option>
                <option value="מומלץ בחום">מומלץ בחום</option>
                <option value="מומלץ">מומלץ</option>
                <option value="מומלץ עם הסתייגויות">מומלץ עם הסתייגויות</option>
                <option value="לא מומלץ">לא מומלץ</option>
              </select>
            </div>

            {/* Print Button */}
            <button
              type="button"
              onClick={() => window.print()}
              className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-purple-700 transition flex items-center justify-center gap-3 shadow-lg mb-3"
            >
              🖨️ הדפס דוח למילוי ידני
            </button>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="w-full bg-blue-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {submitMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  שולח...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  שלח דוח
                </>
              )}
            </button>

            {/* Print Styles */}
            <style>{`
              @media print {
                body { background: white !important; }
                .print\\:hidden { display: none !important; }
                button { display: none !important; }
              }
            `}</style>
          </form>
        </div>
      </div>
    </div>
  );
}