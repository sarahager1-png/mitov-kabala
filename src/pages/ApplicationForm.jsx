import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Send, CheckCircle, Loader2, Upload, FileText, Image, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';


export default function ApplicationForm() {
  const [formData, setFormData] = useState({
    // פרטי תלמידה
    studentName: '',
    studentId: '',
    studentBirthDate: '',
    studentBirthDateHebrew: '',
    studentPhone: '',
    studentPhoneType: '',
    studentPhoneFilter: '',
    prevSchool: '',
    schoolId: '',
    // פרטי הורים
    studentEmail: '',
    fatherName: '',
    fatherPhone: '',
    fatherWhatsapp: false,
    fatherOccupation: '',
    motherName: '',
    motherPhone: '',
    motherWhatsapp: false,
    motherOccupation: '',
    addressCity: '',
    addressStreet: '',
    addressNumber: '',
    // פרטים כלליים
    communityStream: '',
    communityStreamOther: '',
    rabbi: '',
    chabadConnection: '',
    chabadConnectionOther: '',
    chabadParticipation: '',
    chabadParticipationOther: '',
    registrationReason: '',
    // מסמכים
    studentPhoto: '',
    reportCardFile: '',
    parentIdFile: '',
    teacherReportFile: '',
    studentIdFile: '',
    lastTwoYearsReportsFile: '',
    // אישורים
    privacyWaiver: false,
    bylawsAccepted: false,
    // שאלון הורים
    pq: {
      healthy: '', healthDetails: '', healthNotes: '',
      modesty: '', modestyNotes: '',
      socksLength: '',
      shirtCovers: '',
      hasLaptop: '', laptopFilter: '',
      socialStatus: '', socialNotes: '',
      selfConfidence: '', selfConfidenceNotes: '',
      hasDiagnosis: '', diagnosisAttention: false, diagnosisDydactic: false,
      diagnosisPsychoDydactic: false, diagnosisOtherCheck: false, diagnosisNotes: '',
      hasIntegrationHours: '',
      hasEligibilityCommittee: '',
      academicStatus: '', academicNotes: '',
      closingWords: ''
    }
  });
  const [submitted, setSubmitted] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingReport, setUploadingReport] = useState(false);
  const [uploadingParentId, setUploadingParentId] = useState(false);
  const [uploadingTeacherReport, setUploadingTeacherReport] = useState(false);
  const [uploadingStudentId, setUploadingStudentId] = useState(false);
  const [uploadingLastTwoYears, setUploadingLastTwoYears] = useState(false);
  const [networkLogoUrl] = useState('https://mitov-kabala.vercel.app/logo-chabad.png');
  const [schoolLogoUrl, setSchoolLogoUrl] = useState('');
  const [schoolName, setSchoolName] = useState('בית הספר');

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  React.useEffect(() => {
    if (schools.length === 0) return;
    try {
      const currentUrl = window.location.href;
      const urlObj = new URL(currentUrl);
      let refSchoolId = urlObj.searchParams.get('ref');
      if (!refSchoolId && window.location.hash) {
        const hashParts = window.location.hash.split('?');
        if (hashParts[1]) {
          refSchoolId = new URLSearchParams(hashParts[1]).get('ref');
        }
      }
      if (refSchoolId) {
        const school = schools.find(s => s.id === refSchoolId);
        if (school) {
          setFormData(prev => ({ ...prev, schoolId: school.id }));
          setSchoolLogoUrl(school.logoUrl || '');
          setSchoolName(school.name || 'בית הספר');
          return;
        }
      }
      if (schools.length === 1) {
        setFormData(prev => ({ ...prev, schoolId: schools[0].id }));
        setSchoolLogoUrl(schools[0].logoUrl || '');
        setSchoolName(schools[0].name || 'בית הספר');
      }
    } catch (error) {
      if (schools.length === 1) {
        setFormData(prev => ({ ...prev, schoolId: schools[0].id }));
        setSchoolLogoUrl(schools[0].logoUrl || '');
        setSchoolName(schools[0].name || 'בית הספר');
      }
    }
  }, [schools]);

  const selectedSchool = schools.find(s => s.id === formData.schoolId);

  React.useEffect(() => {
    if (selectedSchool) {
      setSchoolLogoUrl(selectedSchool.logoUrl || '');
      setSchoolName(selectedSchool.name || 'בית הספר');
    }
  }, [selectedSchool]);

  const uploadFile = async (file, maxMB, setter, setUploading, successMsg, errorMsg) => {
    if (file.size > maxMB * 1024 * 1024) {
      toast.error(`גודל הקובץ חייב להיות עד ${maxMB}MB`);
      return;
    }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setter(file_url);
      toast.success(successMsg);
    } catch {
      toast.error(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file, 5, (url) => setFormData(p => ({ ...p, studentPhoto: url })), setUploadingPhoto, 'תמונה הועלתה בהצלחה', 'שגיאה בהעלאת תמונה');
  };
  const handleReportUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file, 10, (url) => setFormData(p => ({ ...p, reportCardFile: url })), setUploadingReport, 'תעודה הועלתה בהצלחה', 'שגיאה בהעלאת תעודה');
  };
  const handleParentIdUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file, 10, (url) => setFormData(p => ({ ...p, parentIdFile: url })), setUploadingParentId, 'צילום ת.ז. הועלה בהצלחה', 'שגיאה בהעלאת צילום ת.ז.');
  };
  const handleTeacherReportUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file, 10, (url) => setFormData(p => ({ ...p, teacherReportFile: url })), setUploadingTeacherReport, 'דוח מחנכת הועלה בהצלחה', 'שגיאה בהעלאת דוח מחנכת');
  };
  const handleStudentIdUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file, 10, (url) => setFormData(p => ({ ...p, studentIdFile: url })), setUploadingStudentId, 'צילום ת.ז. תלמידה הועלה בהצלחה', 'שגיאה בהעלאת צילום ת.ז.');
  };
  const handleLastTwoYearsUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadFile(file, 10, (url) => setFormData(p => ({ ...p, lastTwoYearsReportsFile: url })), setUploadingLastTwoYears, 'תעודות הועלו בהצלחה', 'שגיאה בהעלאת תעודות');
  };

  const submitMutation = useMutation({
    mutationFn: async (data) => {
      const certificateFiles = [
        data.studentPhoto,
        data.reportCardFile,
        data.parentIdFile,
        data.teacherReportFile,
        data.studentIdFile,
        data.lastTwoYearsReportsFile
      ].filter(Boolean);

      const registration = await base44.entities.Registration.create({
        ...data,
        certificateFiles,
        status: 'draft',
        applicationStage: 'submitted',
        totalScore: 0,
        decision: 'בטיפול',
        emailsSent: { confirmation: false, decision: false }
      });

      await base44.functions.invoke('sendApplicationConfirmation', {
        studentName: data.studentName,
        studentEmail: data.studentEmail,
        studentBirthDate: data.studentBirthDate,
        studentBirthDateHebrew: data.studentBirthDateHebrew,
        studentPhone: data.studentPhone,
        studentPhoneType: data.studentPhoneType,
        fatherName: data.fatherName,
        fatherPhone: data.fatherPhone,
        fatherWhatsapp: data.fatherWhatsapp,
        fatherOccupation: data.fatherOccupation,
        motherName: data.motherName,
        motherPhone: data.motherPhone,
        motherWhatsapp: data.motherWhatsapp,
        motherOccupation: data.motherOccupation,
        addressCity: data.addressCity,
        addressStreet: data.addressStreet,
        addressNumber: data.addressNumber,
        communityStream: data.communityStream,
        communityStreamOther: data.communityStreamOther,
        rabbi: data.rabbi,
        chabadConnection: data.chabadConnection,
        chabadParticipation: data.chabadParticipation,
        registrationReason: data.registrationReason,
        schoolName: schools.find(s => s.id === data.schoolId)?.name || 'בית הספר',
        schoolId: data.schoolId,
        prevSchool: data.prevSchool
      });

      return registration;
    },
    onSuccess: () => {
      setSubmitted(true);
      toast.success('הפנייה נשלחה בהצלחה!');
    },
    onError: (error) => {
      toast.error('שגיאה בשליחת הפנייה: ' + error.message);
    }
  });

  const fillDemo = () => {
    const school = schools[0];
    setFormData({
      studentName: 'רחל לוי',
      studentId: '312345678',
      studentBirthDate: '2013-09-15',
      studentBirthDateHebrew: "ט' תשרי תשע\"ד",
      studentPhone: '0501234567',
      studentPhoneType: 'smart',
      studentPhoneFilter: 'יש סינון',
      prevSchool: 'בית ספר אורות ירושלים',
      schoolId: school?.id || '',
      studentEmail: 'levi.family@gmail.com',
      fatherName: 'יוסף לוי',
      fatherPhone: '0521234567',
      fatherWhatsapp: true,
      fatherOccupation: 'מהנדס תוכנה',
      motherName: 'מרים לוי',
      motherPhone: '0541234567',
      motherWhatsapp: true,
      motherOccupation: 'מורה לספרות',
      addressCity: 'ירושלים',
      addressStreet: 'רחוב הרצל',
      addressNumber: '15',
      communityStream: 'chabad',
      communityStreamOther: '',
      rabbi: 'הרב שמעון כהן',
      chabadConnection: 'very_much',
      chabadConnectionOther: '',
      chabadParticipation: 'usually_yes',
      chabadParticipationOther: '',
      registrationReason: 'אנחנו מחפשים סביבה חינוכית חב"דית חזקה שתלווה את בתנו בדרך החסידות. שמענו על המוסד המצוין ואנחנו בטוחים שזה המקום הנכון עבורה.',
      studentPhoto: 'https://i.pravatar.cc/300?img=47',
      reportCardFile: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf',
      parentIdFile: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf',
      teacherReportFile: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf',
      studentIdFile: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf',
      lastTwoYearsReportsFile: 'https://www.w3.org/WAI/WCAG21/Techniques/pdf/sample.pdf',
      privacyWaiver: true,
      bylawsAccepted: true
    });
    if (school) {
      setSchoolLogoUrl(school.logoUrl || '');
      setSchoolName(school.name || 'בית הספר');
    }
    toast.success('נתוני דמה הוכנסו — ניתן לשלוח');
  };

  const emptyPQ = {
    healthy: '', healthDetails: '', healthNotes: '',
    modesty: '', modestyNotes: '', socksLength: '', shirtCovers: '',
    hasLaptop: '', laptopFilter: '',
    socialStatus: '', socialNotes: '',
    selfConfidence: '', selfConfidenceNotes: '',
    hasDiagnosis: '', diagnosisAttention: false, diagnosisDydactic: false,
    diagnosisPsychoDydactic: false, diagnosisOtherCheck: false, diagnosisNotes: '',
    hasIntegrationHours: '', hasEligibilityCommittee: '',
    academicStatus: '', academicNotes: '', closingWords: ''
  };

  const emptyForm = {
    studentName: '', studentId: '', studentBirthDate: '', studentBirthDateHebrew: '',
    studentPhone: '', studentPhoneType: '', studentPhoneFilter: '', prevSchool: '', schoolId: '',
    studentEmail: '', fatherName: '', fatherPhone: '', fatherWhatsapp: false, fatherOccupation: '',
    motherName: '', motherPhone: '', motherWhatsapp: false, motherOccupation: '',
    addressCity: '', addressStreet: '', addressNumber: '',
    communityStream: '', communityStreamOther: '', rabbi: '',
    chabadConnection: '', chabadConnectionOther: '', chabadParticipation: '', chabadParticipationOther: '',
    registrationReason: '', studentPhoto: '', reportCardFile: '', parentIdFile: '',
    teacherReportFile: '', studentIdFile: '', lastTwoYearsReportsFile: '',
    privacyWaiver: false, bylawsAccepted: false, pq: emptyPQ
  };

  const updatePQ = (field, value) => setFormData(p => ({
    ...p,
    pq: { ...p.pq, [field]: value }
  }));

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.studentName || !formData.studentId || !formData.studentBirthDate || !formData.schoolId ||
        !formData.fatherName || !formData.fatherPhone || !formData.motherName || !formData.motherPhone ||
        !formData.studentEmail || !formData.addressCity || !formData.addressStreet || !formData.addressNumber) {
      toast.error('נא למלא את כל השדות החובה');
      return;
    }
    if (!formData.studentPhoto) { toast.error('נא להעלות תמונה של התלמידה'); return; }
    if (!formData.reportCardFile) { toast.error('נא להעלות תעודת מחצית'); return; }
    if (!formData.parentIdFile) { toast.error('נא להעלות צילום ת.ז. הורה'); return; }
    if (!formData.privacyWaiver) { toast.error('נדרש אישור ויתור סודיות'); return; }
    if (!formData.bylawsAccepted) { toast.error('נדרש אישור קבלת התקנון'); return; }

    submitMutation.mutate(formData);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4" dir="rtl">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">הפנייה התקבלה בהצלחה!</h2>
            <p className="text-slate-600">שלחנו אישור למייל שהזנת. תקבלו מייל לקביעת ראיון בהקדם.</p>
          </div>
          <button
            onClick={() => { setSubmitted(false); setFormData(emptyForm); }}
            className="bg-blue-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-black transition"
          >
            שלח פנייה נוספת
          </button>
        </div>
      </div>
    );
  }

  const inputClass = (color = 'blue') =>
    `w-full border-2 border-slate-200 rounded-lg px-4 py-3 font-medium focus:outline-none focus:ring-2 focus:ring-${color}-900`;
  const fileClass = (color = 'green') =>
    `w-full border-2 border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-${color}-900 file:ml-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-${color}-900 file:text-white file:font-bold hover:file:bg-${color}-800`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 py-12" dir="rtl">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="bg-gradient-to-br from-blue-900 to-indigo-900 p-8 text-white relative">
            <p className="text-sm font-bold mb-3 absolute top-4 right-4">ב"ה</p>
            <Link
              to={createPageUrl('Home')}
              className="absolute top-4 left-4 flex items-center gap-2 text-white hover:text-blue-200 transition font-bold text-sm"
            >
              <ArrowRight className="w-4 h-4" />
              חזרה לדף הבית
            </Link>
            <div className="text-center">
              <div className="flex items-center justify-center gap-4 mb-4">
                <img
                  src="https://mitov-kabala.vercel.app/logo-beit-chaya.png"
                  alt="לוגו בית חיה מושקא"
                  className="h-20"
                  onError={(e) => e.target.style.display = 'none'}
                />
                <img
                  src={networkLogoUrl}
                  alt="לוגו רשת"
                  className="h-16"
                  onError={(e) => e.target.src = 'https://chabad.org/sites/all/themes/chabad2/logo.png'}
                />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{schoolName}</h2>
              <div className="text-blue-100 text-sm mb-4 space-y-0.5">
                <p>מנהלת: חני למברג</p>
                <p>מנהלת חטיבת הנעורים: ציפי וילהלם</p>
              </div>
              <h1 className="text-3xl font-bold mb-2">📝 טופס רישום למוסד</h1>
              <p className="text-blue-100">מלאי את הפרטים ונחזור אליכם בהקדם</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {/* כפתור נתוני דמה */}
            <div className="flex justify-end">
              <button type="button" onClick={fillDemo}
                className="text-xs font-bold text-slate-400 hover:text-indigo-600 border border-dashed border-slate-300 hover:border-indigo-400 px-3 py-1.5 rounded-lg transition">
                🧪 מלא נתוני דמה
              </button>
            </div>

            {/* בחירת מוסד */}
            {schools.length > 1 && !formData.schoolId && (
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  בחירת מוסד <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.schoolId}
                  onChange={(e) => setFormData({ ...formData, schoolId: e.target.value })}
                  className={inputClass('blue')}
                  required
                >
                  <option value="">בחרי מוסד...</option>
                  {schools.map(school => (
                    <option key={school.id} value={school.id}>{school.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* ══ 1. פרטי התלמידה ══ */}
            <div className="bg-blue-50 p-5 rounded-xl border-r-4 border-blue-900">
              <h3 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
                <span className="bg-blue-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">1</span>
                פרטי התלמידה
              </h3>
              <div className="space-y-4">

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    שם התלמידה המלא <span className="text-red-500">*</span>
                  </label>
                  <input type="text" value={formData.studentName}
                    onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                    className={inputClass('blue')} placeholder="שם פרטי ומשפחה" required />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    מספר ת.ז. <span className="text-red-500">*</span>
                  </label>
                  <input type="text" value={formData.studentId}
                    onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                    className={inputClass('blue')} placeholder="9 ספרות" required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      תאריך לידה (לועזי) <span className="text-red-500">*</span>
                    </label>
                    <input type="date" value={formData.studentBirthDate}
                      onChange={(e) => setFormData({ ...formData, studentBirthDate: e.target.value })}
                      className={inputClass('blue')} required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      תאריך לידה (עברי)
                    </label>
                    <input type="text" value={formData.studentBirthDateHebrew}
                      onChange={(e) => setFormData({ ...formData, studentBirthDateHebrew: e.target.value })}
                      className={inputClass('blue')} placeholder="כגון: י״ד אדר תשפ״ה" />
                  </div>
                </div>

                {/* נייד תלמידה */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    נייד תלמידה <span className="text-slate-400 font-normal">(רשות)</span>
                  </label>
                  <input type="tel" value={formData.studentPhone}
                    onChange={(e) => setFormData({ ...formData, studentPhone: e.target.value })}
                    className={inputClass('blue')} placeholder="05X-XXXXXXX" />
                </div>

                {formData.studentPhone && (
                  <div className="bg-white rounded-lg border border-blue-200 p-4 space-y-3">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">סוג הטלפון</label>
                      <div className="flex flex-wrap gap-3">
                        {[['smart', 'חכם'], ['half_touch', 'חצי טאצ\''], ['simple', 'פשוט']].map(([val, label]) => (
                          <label key={val} className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="studentPhoneType" value={val}
                              checked={formData.studentPhoneType === val}
                              onChange={(e) => setFormData({ ...formData, studentPhoneType: e.target.value })}
                              className="w-4 h-4 text-blue-900" />
                            <span className="text-sm font-medium">{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">סוג הסינון</label>
                      <input type="text" value={formData.studentPhoneFilter}
                        onChange={(e) => setFormData({ ...formData, studentPhoneFilter: e.target.value })}
                        className={inputClass('blue')} placeholder="פרט/י את סוג הסינון..." />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">מוסד לימודים קודם</label>
                  <input type="text" value={formData.prevSchool}
                    onChange={(e) => setFormData({ ...formData, prevSchool: e.target.value })}
                    className={inputClass('blue')} placeholder="בית ספר יסודי..." />
                </div>

              </div>
            </div>

            {/* ══ 2. פרטי הורים ══ */}
            <div className="bg-purple-50 p-5 rounded-xl border-r-4 border-purple-900">
              <h3 className="font-bold text-purple-900 mb-4 flex items-center gap-2">
                <span className="bg-purple-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">2</span>
                פרטי הורים
              </h3>
              <div className="space-y-4">

                {/* אב */}
                <div className="bg-white rounded-lg border border-purple-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-purple-900">👨 פרטי האב</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        שם האב <span className="text-red-500">*</span>
                      </label>
                      <input type="text" value={formData.fatherName}
                        onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                        className={inputClass('purple')} placeholder="שם מלא" required />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        עיסוק האב
                      </label>
                      <input type="text" value={formData.fatherOccupation}
                        onChange={(e) => setFormData({ ...formData, fatherOccupation: e.target.value })}
                        className={inputClass('purple')} placeholder="מקצוע / תפקיד" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      נייד האב <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-3 items-center">
                      <input type="tel" value={formData.fatherPhone}
                        onChange={(e) => setFormData({ ...formData, fatherPhone: e.target.value })}
                        className={inputClass('purple')} placeholder="05X-XXXXXXX" required />
                      <label className="flex items-center gap-2 cursor-pointer whitespace-nowrap">
                        <input type="checkbox" checked={formData.fatherWhatsapp}
                          onChange={(e) => setFormData({ ...formData, fatherWhatsapp: e.target.checked })}
                          className="w-4 h-4 text-purple-900" />
                        <span className="text-sm font-medium">📱 ווצאפ</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* אם */}
                <div className="bg-white rounded-lg border border-purple-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-purple-900">👩 פרטי האם</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        שם האם <span className="text-red-500">*</span>
                      </label>
                      <input type="text" value={formData.motherName}
                        onChange={(e) => setFormData({ ...formData, motherName: e.target.value })}
                        className={inputClass('purple')} placeholder="שם מלא" required />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">
                        עיסוק האם
                      </label>
                      <input type="text" value={formData.motherOccupation}
                        onChange={(e) => setFormData({ ...formData, motherOccupation: e.target.value })}
                        className={inputClass('purple')} placeholder="מקצוע / תפקיד" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      נייד האם <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-3 items-center">
                      <input type="tel" value={formData.motherPhone}
                        onChange={(e) => setFormData({ ...formData, motherPhone: e.target.value })}
                        className={inputClass('purple')} placeholder="05X-XXXXXXX" required />
                      <label className="flex items-center gap-2 cursor-pointer whitespace-nowrap">
                        <input type="checkbox" checked={formData.motherWhatsapp}
                          onChange={(e) => setFormData({ ...formData, motherWhatsapp: e.target.checked })}
                          className="w-4 h-4 text-purple-900" />
                        <span className="text-sm font-medium">📱 ווצאפ</span>
                      </label>
                    </div>
                  </div>
                </div>

                {/* כתובת */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    כתובת מגורים <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div className="col-span-2 md:col-span-1">
                      <input type="text" value={formData.addressCity}
                        onChange={(e) => setFormData({ ...formData, addressCity: e.target.value })}
                        className={inputClass('purple')} placeholder="עיר" required />
                    </div>
                    <div>
                      <input type="text" value={formData.addressStreet}
                        onChange={(e) => setFormData({ ...formData, addressStreet: e.target.value })}
                        className={inputClass('purple')} placeholder="רחוב" required />
                    </div>
                    <div>
                      <input type="text" value={formData.addressNumber}
                        onChange={(e) => setFormData({ ...formData, addressNumber: e.target.value })}
                        className={inputClass('purple')} placeholder="מס' בית" required />
                    </div>
                  </div>
                </div>

                {/* דוא"ל */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    כתובת דוא"ל <span className="text-red-500">*</span>
                  </label>
                  <input type="email" value={formData.studentEmail}
                    onChange={(e) => setFormData({ ...formData, studentEmail: e.target.value })}
                    className={inputClass('purple')} placeholder="email@example.com" required />
                </div>

              </div>
            </div>

            {/* ══ 3. פרטים כלליים ══ */}
            <div className="bg-teal-50 p-5 rounded-xl border-r-4 border-teal-700">
              <h3 className="font-bold text-teal-800 mb-4 flex items-center gap-2">
                <span className="bg-teal-700 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">3</span>
                פרטים כלליים
              </h3>
              <div className="space-y-5">

                {/* זרם */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    הזרם שאליו משתייך הבית
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {[
                      ['chabad', 'חב"ד'],
                      ['haredi', 'חרדי'],
                      ['national_religious', 'דתי לאומי'],
                      ['religious', 'דתי'],
                      ['other', 'אחר']
                    ].map(([val, label]) => (
                      <label key={val} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="communityStream" value={val}
                          checked={formData.communityStream === val}
                          onChange={(e) => setFormData({ ...formData, communityStream: e.target.value })}
                          className="w-4 h-4 text-teal-700" />
                        <span className="text-sm font-medium">{label}</span>
                      </label>
                    ))}
                  </div>
                  {formData.communityStream === 'other' && (
                    <input type="text" value={formData.communityStreamOther}
                      onChange={(e) => setFormData({ ...formData, communityStreamOther: e.target.value })}
                      className={`${inputClass('teal')} mt-2`} placeholder="פרטו..." />
                  )}
                </div>

                {/* רב */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    הרב איתו אתם מתייעצים
                  </label>
                  <input type="text" value={formData.rabbi}
                    onChange={(e) => setFormData({ ...formData, rabbi: e.target.value })}
                    className={inputClass('teal')} placeholder="שם הרב" />
                </div>

                {/* קשר לחב"ד */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    מידת הקשר שלכם לשליח חב"ד / לקהילת חב"ד בעירכם
                  </label>
                  <div className="flex flex-col gap-2">
                    {[
                      ['very_much', 'במידה רבה מאוד'],
                      ['much', 'במידה רבה'],
                      ['little', 'במידה מועטה'],
                      ['none', 'אין לנו כל קשר'],
                      ['other', 'אחר']
                    ].map(([val, label]) => (
                      <label key={val} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="chabadConnection" value={val}
                          checked={formData.chabadConnection === val}
                          onChange={(e) => setFormData({ ...formData, chabadConnection: e.target.value })}
                          className="w-4 h-4 text-teal-700" />
                        <span className="text-sm font-medium">{label}</span>
                      </label>
                    ))}
                  </div>
                  {formData.chabadConnection === 'other' && (
                    <input type="text" value={formData.chabadConnectionOther}
                      onChange={(e) => setFormData({ ...formData, chabadConnectionOther: e.target.value })}
                      className={`${inputClass('teal')} mt-2`} placeholder="פרטו..." />
                  )}
                </div>

                {/* השתתפות */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    אנו משתתפים בשיעורי חסידות / בהתוועדויות / באירועים חסידיים
                  </label>
                  <div className="flex flex-col gap-2">
                    {[
                      ['usually_yes', 'בד"כ כן'],
                      ['sometimes', 'לפעמים'],
                      ['usually_not', 'בדרך כלל לא'],
                      ['never', 'בכלל לא'],
                      ['other', 'אחר']
                    ].map(([val, label]) => (
                      <label key={val} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="chabadParticipation" value={val}
                          checked={formData.chabadParticipation === val}
                          onChange={(e) => setFormData({ ...formData, chabadParticipation: e.target.value })}
                          className="w-4 h-4 text-teal-700" />
                        <span className="text-sm font-medium">{label}</span>
                      </label>
                    ))}
                  </div>
                  {formData.chabadParticipation === 'other' && (
                    <input type="text" value={formData.chabadParticipationOther}
                      onChange={(e) => setFormData({ ...formData, chabadParticipationOther: e.target.value })}
                      className={`${inputClass('teal')} mt-2`} placeholder="פרטו..." />
                  )}
                </div>

                {/* סיבת הרישום */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    הסיבה לבקשתכם לרשום את בתכם לביה"ס שלנו
                  </label>
                  <textarea value={formData.registrationReason}
                    onChange={(e) => setFormData({ ...formData, registrationReason: e.target.value })}
                    className={`${inputClass('teal')} resize-none`} rows={3}
                    placeholder="תארו בקצרה..." />
                </div>

              </div>
            </div>

            {/* ══ 4. שאלון הורים - הכרות עם התלמידה ══ */}
            <div className="bg-rose-50 p-5 rounded-xl border-r-4 border-rose-700">
              <h3 className="font-bold text-rose-800 mb-4 flex items-center gap-2">
                <span className="bg-rose-700 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">4</span>
                שאלון הורים — הכרות עם התלמידה
              </h3>
              <div className="space-y-5">

                {/* 1. בריאות */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">1. בתנו בדר"כ בריאה ואינה סובלת מאלרגיות?</p>
                  <div className="flex gap-4">
                    {[['yes','כן'],['no','לא']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_healthy" value={v} checked={formData.pq.healthy===v}
                          onChange={() => updatePQ('healthy', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                  {formData.pq.healthy === 'no' && (
                    <input type="text" value={formData.pq.healthDetails}
                      onChange={e => updatePQ('healthDetails', e.target.value)}
                      className={inputClass('rose')} placeholder="נא לפרט..." />
                  )}
                  <input type="text" value={formData.pq.healthNotes}
                    onChange={e => updatePQ('healthNotes', e.target.value)}
                    className={inputClass('rose')} placeholder="רצינו ליידע / לבקש (רשות)..." />
                </div>

                {/* 2. זרם — כבר ממולא בסעיף 3, מציגים תזכורת */}
                <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 text-sm text-rose-800">
                  <span className="font-bold">2. זרם דתי</span> — הוזן בסעיף 3 "פרטים כלליים" לעיל.
                </div>

                {/* 3. צניעות */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">3. אנו חושבים כי בתנו (צניעות):</p>
                  <div className="flex flex-col gap-2">
                    {[
                      ['always_very','תמיד מאוד צנועה'],
                      ['tries','משתדלת להיות צנועה'],
                      ['not_really','לא ממש צנועה'],
                      ['needs_improvement','נדרש ממנה שיפור משמעותי בצניעות']
                    ].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_modesty" value={v} checked={formData.pq.modesty===v}
                          onChange={() => updatePQ('modesty', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                  <input type="text" value={formData.pq.modestyNotes}
                    onChange={e => updatePQ('modestyNotes', e.target.value)}
                    className={inputClass('rose')} placeholder="רצינו ליידע / לבקש (רשות)..." />
                </div>

                {/* 4א. גרביים */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">4א. אחר הצהרים ובחופשים — גרביים:</p>
                  <div className="flex flex-col gap-2">
                    {[
                      ['long_always','ארוכים (לפחות עד הברך) תמיד'],
                      ['short_usually','קצרים בדר"כ'],
                      ['none','בלי גרביים כלל']
                    ].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_socks" value={v} checked={formData.pq.socksLength===v}
                          onChange={() => updatePQ('socksLength', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 4ב. חולצות/שמלות */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">4ב. החולצות / השמלות מכסות את הצוואר כנדרש, והשרוול את המרפק:</p>
                  <div className="flex flex-col gap-2">
                    {[
                      ['always','תמיד'],
                      ['usually_yes','בדר"כ כן'],
                      ['usually_no','בדר"כ לא'],
                      ['never','אף פעם לא']
                    ].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_shirt" value={v} checked={formData.pq.shirtCovers===v}
                          onChange={() => updatePQ('shirtCovers', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 5. מחשב */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">5. לבתכם יש מחשב נייד משלה?</p>
                  <div className="flex gap-4">
                    {[['yes','כן'],['no','לא']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_laptop" value={v} checked={formData.pq.hasLaptop===v}
                          onChange={() => updatePQ('hasLaptop', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                  {formData.pq.hasLaptop === 'yes' && (
                    <input type="text" value={formData.pq.laptopFilter}
                      onChange={e => updatePQ('laptopFilter', e.target.value)}
                      className={inputClass('rose')} placeholder="סוג החסימה..." />
                  )}
                </div>

                {/* 6. מצב חברתי */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">6. מצב חברתי של בתכם:</p>
                  <div className="flex flex-wrap gap-3">
                    {[['very_good','טוב מאוד'],['good','טוב'],['fair','סביר'],['needs_improvement','נדרש שיפור']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_social" value={v} checked={formData.pq.socialStatus===v}
                          onChange={() => updatePQ('socialStatus', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                  <input type="text" value={formData.pq.socialNotes}
                    onChange={e => updatePQ('socialNotes', e.target.value)}
                    className={inputClass('rose')} placeholder="רצינו ליידע / לבקש (רשות)..." />
                </div>

                {/* 7. ביטחון עצמי */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">7. הביטחון העצמי של בתנו הוא:</p>
                  <div className="flex flex-wrap gap-3">
                    {[['very_good','טוב מאוד'],['good','טוב'],['fair','סביר'],['needs_improvement','נדרש שיפור']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_confidence" value={v} checked={formData.pq.selfConfidence===v}
                          onChange={() => updatePQ('selfConfidence', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                  <input type="text" value={formData.pq.selfConfidenceNotes}
                    onChange={e => updatePQ('selfConfidenceNotes', e.target.value)}
                    className={inputClass('rose')} placeholder="רצינו ליידע / לבקש (רשות)..." />
                </div>

                {/* 8. אבחון */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">8. לבתנו יש אבחון?</p>
                  <div className="flex gap-4">
                    {[['yes','כן'],['no','לא']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_diagnosis" value={v} checked={formData.pq.hasDiagnosis===v}
                          onChange={() => updatePQ('hasDiagnosis', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                  {formData.pq.hasDiagnosis === 'yes' && (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-slate-600">סוג האבחון:</p>
                      <div className="flex flex-wrap gap-3">
                        {[
                          ['diagnosisAttention','קשב'],
                          ['diagnosisDydactic','דידקטי'],
                          ['diagnosisPsychoDydactic','פסיכודידקטי'],
                          ['diagnosisOtherCheck','אחר']
                        ].map(([field,label]) => (
                          <label key={field} className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={formData.pq[field]}
                              onChange={e => updatePQ(field, e.target.checked)}
                              className="w-4 h-4 text-rose-700" />
                            <span className="text-sm font-medium">{label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                  <input type="text" value={formData.pq.diagnosisNotes}
                    onChange={e => updatePQ('diagnosisNotes', e.target.value)}
                    className={inputClass('rose')} placeholder="רצינו ליידע / לבקש (רשות)..." />
                </div>

                {/* 9. שעות שילוב */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-2">
                  <p className="text-sm font-bold text-slate-700">9. בתנו קיבלה שעות שילוב?</p>
                  <div className="flex gap-4">
                    {[['yes','כן'],['no','לא']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_integration" value={v} checked={formData.pq.hasIntegrationHours===v}
                          onChange={() => updatePQ('hasIntegrationHours', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 10. ועדת זכאות */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-2">
                  <p className="text-sm font-bold text-slate-700">10. בתנו עברה ועדת זכאות ואפיון?</p>
                  <div className="flex gap-4">
                    {[['yes','כן'],['no','לא']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_eligibility" value={v} checked={formData.pq.hasEligibilityCommittee===v}
                          onChange={() => updatePQ('hasEligibilityCommittee', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 11. מצב לימודי */}
                <div className="bg-white rounded-lg border border-rose-200 p-4 space-y-3">
                  <p className="text-sm font-bold text-slate-700">11. מצבה הלימודי של בתנו:</p>
                  <div className="flex flex-wrap gap-3">
                    {[['very_good','טוב מאוד'],['good','טוב'],['fair','סביר'],['needs_improvement','נדרש שיפור']].map(([v,l]) => (
                      <label key={v} className="flex items-center gap-2 cursor-pointer">
                        <input type="radio" name="pq_academic" value={v} checked={formData.pq.academicStatus===v}
                          onChange={() => updatePQ('academicStatus', v)} className="w-4 h-4 text-rose-700" />
                        <span className="text-sm font-medium">{l}</span>
                      </label>
                    ))}
                  </div>
                  <input type="text" value={formData.pq.academicNotes}
                    onChange={e => updatePQ('academicNotes', e.target.value)}
                    className={inputClass('rose')} placeholder="רצינו ליידע / לבקש (רשות)..." />
                </div>

                {/* 12. מילים לסיום */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">12. מילים לסיום</label>
                  <textarea value={formData.pq.closingWords}
                    onChange={e => updatePQ('closingWords', e.target.value)}
                    className={`${inputClass('rose')} resize-none`} rows={3}
                    placeholder="כל מה שתרצו לשתף..." />
                </div>

              </div>
            </div>

            {/* ══ 5. מסמכים נדרשים ══ */}
            <div className="bg-green-50 p-5 rounded-xl border-r-4 border-green-900">
              <h3 className="font-bold text-green-900 mb-4 flex items-center gap-2">
                <span className="bg-green-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">5</span>
                מסמכים נדרשים
              </h3>
              <div className="space-y-4">

                {/* תמונה */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    <Image className="w-4 h-4 inline ml-1" />
                    תמונת התלמידה <span className="text-red-500">*</span>
                  </label>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} disabled={uploadingPhoto}
                    className={fileClass('green')} />
                  {uploadingPhoto && <p className="text-xs text-slate-500 mt-1">מעלה...</p>}
                  {formData.studentPhoto && (
                    <img src={formData.studentPhoto} alt="תמונה" className="mt-2 h-24 w-24 object-cover rounded-lg border-2 border-green-900" />
                  )}
                </div>

                {/* צילום ת.ז. תלמידה */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    <FileText className="w-4 h-4 inline ml-1" />
                    צילום ספח ת.ז. תלמידה או ת.ז תלמידה
                  </label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleStudentIdUpload} disabled={uploadingStudentId}
                    className={fileClass('green')} />
                  {uploadingStudentId && <p className="text-xs text-slate-500 mt-1">מעלה...</p>}
                  {formData.studentIdFile && <p className="text-xs text-green-700 mt-1 font-bold">✓ צילום ת.ז. הועלה בהצלחה</p>}
                </div>

                {/* תעודת מחצית */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    <FileText className="w-4 h-4 inline ml-1" />
                    תעודת מחצית א' <span className="text-red-500">*</span>
                  </label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleReportUpload} disabled={uploadingReport}
                    className={fileClass('green')} />
                  {uploadingReport && <p className="text-xs text-slate-500 mt-1">מעלה...</p>}
                  {formData.reportCardFile && <p className="text-xs text-green-700 mt-1 font-bold">✓ תעודה הועלתה בהצלחה</p>}
                </div>

                {/* תעודות שנתיים אחרונות */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    <FileText className="w-4 h-4 inline ml-1" />
                    תעודות של השנתיים האחרונות
                  </label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleLastTwoYearsUpload} disabled={uploadingLastTwoYears}
                    className={fileClass('green')} />
                  {uploadingLastTwoYears && <p className="text-xs text-slate-500 mt-1">מעלה...</p>}
                  {formData.lastTwoYearsReportsFile && <p className="text-xs text-green-700 mt-1 font-bold">✓ תעודות הועלו בהצלחה</p>}
                </div>

                {/* צילום ת.ז. הורה */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    <FileText className="w-4 h-4 inline ml-1" />
                    צילום ת.ז. הורה <span className="text-red-500">*</span>
                  </label>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleParentIdUpload} disabled={uploadingParentId}
                    className={fileClass('green')} />
                  {uploadingParentId && <p className="text-xs text-slate-500 mt-1">מעלה...</p>}
                  {formData.parentIdFile && <p className="text-xs text-green-700 mt-1 font-bold">✓ צילום ת.ז. הועלה בהצלחה</p>}
                </div>

                {/* הערה לתלמידות חוץ */}
                <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-3 text-sm text-yellow-900">
                  <strong>שימו לב:</strong> תלמידות שעולות לכיתה ז' / ח' שאינן תושבות חיפה ושלא למדו בשנה"ל תשפ"ו בביה"ס היסודי 'בית חיה', חייבות להביא טופס אישור לימודי חוץ ממחלקת החינוך ברשות המקומית שבה הן גרות.
                </div>

              </div>
            </div>

            {/* ══ 6. אישורים נדרשים ══ */}
            <div className="bg-amber-50 p-5 rounded-xl border-r-4 border-amber-900">
              <h3 className="font-bold text-amber-900 mb-4 flex items-center gap-2">
                <span className="bg-amber-900 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs">6</span>
                אישורים נדרשים
              </h3>
              <div className="space-y-4">

                <label className="flex items-start gap-3 cursor-pointer p-3 bg-white rounded-lg border-2 border-slate-200 hover:border-amber-900 transition">
                  <input
                    type="checkbox"
                    checked={formData.privacyWaiver}
                    onChange={(e) => setFormData({ ...formData, privacyWaiver: e.target.checked })}
                    className="mt-1 w-5 h-5 text-amber-900 focus:ring-2 focus:ring-amber-900"
                    required
                  />
                  <span className="text-sm text-slate-700">
                    <strong className="text-amber-900">ויתור סודיות</strong>
                    <br />
                    אנו נותנים בזה רשות לביה"ס 'בית חיה מושקא' לקבל מהגורמים הרלוונטים את המידע הפסיכולוגי / חינוכי / סוציאלי / רפואי / פרארפואי / אחר הנחוץ לקבלת בתכם לביה"ס.
                  </span>
                </label>

                <label className="flex items-start gap-3 cursor-pointer p-3 bg-white rounded-lg border-2 border-slate-200 hover:border-amber-900 transition">
                  <input
                    type="checkbox"
                    checked={formData.bylawsAccepted}
                    onChange={(e) => setFormData({ ...formData, bylawsAccepted: e.target.checked })}
                    className="mt-1 w-5 h-5 text-amber-900 focus:ring-2 focus:ring-amber-900"
                    required
                  />
                  <span className="text-sm text-slate-700">
                    <strong className="text-amber-900">קראתי ואני מאשרת את תקנון בית הספר</strong>
                    <br />
                    {selectedSchool?.bylawsFileUrl ? (
                      <a
                        href={selectedSchool.bylawsFileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-900 underline font-bold hover:text-blue-700 inline-flex items-center gap-1 mt-1"
                      >
                        📄 לחצי כאן לקריאת התקנון המלא
                      </a>
                    ) : (
                      <span className="text-xs text-slate-500 mt-1 block">התקנון יהיה זמין בקרוב</span>
                    )}
                  </span>
                </label>

              </div>
            </div>

            {/* Info */}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
              <p className="text-sm text-blue-900 font-medium">
                💡 לאחר שליחת הפנייה, תקבלו מייל לקביעת ראיון.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="w-full bg-blue-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-black transition flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {submitMutation.isPending ? (
                <><Loader2 className="w-5 h-5 animate-spin" />שולח...</>
              ) : (
                <><Send className="w-5 h-5" />שלח פנייה</>
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}
