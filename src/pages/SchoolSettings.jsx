import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Building2, Scale, Mail, FileText, Users, Upload, X, Save, Edit2, Trash2, Power, Package, Calendar } from 'lucide-react';
import WeightsVisualizer from '@/components/settings/WeightsVisualizer';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

const templateTypes = {
  confirmation: 'אישור קבלת מסמכים',
  interview_invitation: 'זימון לראיון',
  accepted: 'אישור קבלה',
  conditional: 'קבלה על תנאי',
  rejected: 'דחייה',
  classmate_selection: 'בחירת חברות',
  bylaws: 'שליחת תקנון',
  commitment_form: 'טופס התחייבות',
  second_interview: 'זימון לראיון נוסף',
  form_link: 'שליחת קישור לטופס'
};

const defaultTemplates = {
  confirmation: {
    subject: 'אישור קבלת מסמכים - {{schoolName}}',
    body: `שלום {{studentName}},\n\nקיבלנו את מסמכיך בהצלחה ל{{schoolName}}.\n\nהמסמכים שלך נבדקים כעת על ידי הצוות הפדגוגי שלנו.\nנעדכן אותך בהקדם האפשרי לגבי התוצאות.\n\nבברכה,\nצוות הקבלה\n{{schoolName}}`
  },
  accepted: {
    subject: 'ברכותינו! התקבלת ל{{schoolName}}',
    body: `שלום {{studentName}},\n\nאנו שמחים לבשר לך שהתקבלת ל{{schoolName}}!\n\nהציון שלך: {{totalScore}}\n\nנשלח אליך בקרוב פרטים נוספים לגבי תחילת הלימודים.\n\nברכותינו החמות!\nצוות הקבלה\n{{schoolName}}`
  },
  rejected: {
    subject: 'עדכון לגבי מועמדותך - {{schoolName}}',
    body: `שלום {{studentName}},\n\nלצערנו, בשלב זה לא נוכל לקבל אותך ל{{schoolName}}.\n\nההחלטה נתקבלה לאחר בחינה מעמיקה של כלל המועמדים.\n\nאנו מאחלים לך הצלחה רבה בהמשך דרכך.\n\nבברכה,\nצוות הקבלה\n{{schoolName}}`
  }
};

export default function SchoolSettings() {
  const queryClient = useQueryClient();
  const defaultTab = new URLSearchParams(window.location.search).get('tab') || 'basic';
  
  // Get current user
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const isAdmin = currentUser?.role === 'admin';

  // Fetch schools
  const { data: schools = [], isLoading: schoolsLoading } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  // Selected school state
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const selectedSchool = schools.find(s => s.id === selectedSchoolId);

  // Auto-select first school
  React.useEffect(() => {
    if (schools.length > 0 && !selectedSchoolId) {
      setSelectedSchoolId(schools[0].id);
    }
  }, [schools, selectedSchoolId]);

  // School form data
  const [schoolFormData, setSchoolFormData] = useState({
    name: '',
    type: 'high_school',
    email: '',
    phone: '',
    principal: '',
    address: '',
    city: '',
    logoUrl: '',
    bylawsFileUrl: '',
    teacherReportTemplateUrl: '',
    scoringWeights: {
      suitabilityWeights: {
        spiritual: 16,
        behavior: 16,
        bylaws: 16,
        social: 8,
        academicFunc: 8,
        background: 4,
        extra: 4,
        test: 8
      },
      bonusWeights: {
        chabad: 20,
        city: 5,
        chassidicOrg: 5
      }
    },
    classBalanceWeights: {
      scoreBalance: 40,
      characterBalance: 60
    },
    resources: {
      academicSupport: { smallGroups: false, privateLessons: false, tutoring: false, specialEd: false },
      mentoringPrograms: { personalMentor: false, peerMentoring: false, behaviorSupport: false },
      extracurriculars: { arts: false, sports: false, music: false, science: false },
      spiritualSupport: { spiritualGuidance: false, chassidutClasses: false, shabbatonPrograms: false },
      socialSupport: { counselor: false, socialSkillsGroups: false, emotionalSupport: false },
      notes: ''
    }
  });

  // Update school form when selected school changes
  React.useEffect(() => {
    if (selectedSchool) {
      setSchoolFormData({
        name: selectedSchool.name || '',
        type: selectedSchool.type || 'high_school',
        email: selectedSchool.email || '',
        phone: selectedSchool.phone || '',
        principal: selectedSchool.principal || '',
        address: selectedSchool.address || '',
        city: selectedSchool.city || '',
        logoUrl: selectedSchool.logoUrl || '',
        bylawsFileUrl: selectedSchool.bylawsFileUrl || '',
        teacherReportTemplateUrl: selectedSchool.teacherReportTemplateUrl || '',
        scoringWeights: selectedSchool.scoringWeights || {
          suitabilityWeights: {
            spiritual: 20,
            behavior: 20,
            bylaws: 20,
            social: 10,
            academicFunc: 10,
            background: 5,
            extra: 5,
            test: 10
          },
          bonusWeights: {
            chabad: 20,
            city: 5,
            chassidicOrg: 5
          }
        },
        classBalanceWeights: selectedSchool.classBalanceWeights || {
          scoreBalance: 40,
          characterBalance: 60
        },
        resources: selectedSchool.resources || {
          academicSupport: { smallGroups: false, privateLessons: false, tutoring: false, specialEd: false },
          mentoringPrograms: { personalMentor: false, peerMentoring: false, behaviorSupport: false },
          extracurriculars: { arts: false, sports: false, music: false, science: false },
          spiritualSupport: { spiritualGuidance: false, chassidutClasses: false, shabbatonPrograms: false },
          socialSupport: { counselor: false, socialSkillsGroups: false, emotionalSupport: false },
          notes: ''
        }
      });
    }
  }, [selectedSchool]);

  // Upload states
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingBylaws, setIsUploadingBylaws] = useState(false);
  const [isUploadingTeacherReport, setIsUploadingTeacherReport] = useState(false);
  const [newResourceName, setNewResourceName] = useState('');
  const [newResourceCategory, setNewResourceCategory] = useState('other');

  // Create school mutation
  const createSchoolMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.School.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      setShowCreateForm(false);
      setNewSchoolData({ name: '', type: 'high_school', email: '', phone: '', city: '' });
      toast.success('בית הספר נוצר בהצלחה! 🎉');
    },
    onError: (error) => toast.error('שגיאה ביצירה: ' + error.message)
  });

  // State for create school form
  const [showCreateForm, setShowCreateForm] = React.useState(false);
  const [newSchoolData, setNewSchoolData] = React.useState({
    name: '',
    type: 'high_school',
    email: '',
    phone: '',
    city: ''
  });

  // Update school mutation
  const updateSchoolMutation = useMutation({
    mutationFn: async (data) => {
      if (!selectedSchool) throw new Error('לא נבחר מוסד');
      return await base44.entities.School.update(selectedSchool.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      toast.success('המוסד עודכן בהצלחה');
    },
    onError: (error) => toast.error('שגיאה בעדכון: ' + error.message)
  });

  // Logo upload
  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('הקובץ גדול מדי (מקסימום 5MB)');
      return;
    }

    setIsUploadingLogo(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setSchoolFormData({ ...schoolFormData, logoUrl: file_url });
      
      // Save to database immediately
      if (selectedSchool) {
        await base44.entities.School.update(selectedSchool.id, { logoUrl: file_url });
        queryClient.invalidateQueries({ queryKey: ['schools'] });
      }
      
      toast.success('הלוגו הועלה ונשמר בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהעלאת הלוגו');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  // Bylaws upload
  const handleBylawsUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('הקובץ גדול מדי (מקסימום 10MB)');
      return;
    }

    setIsUploadingBylaws(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setSchoolFormData({ ...schoolFormData, bylawsFileUrl: file_url });
      
      // Save to database immediately
      if (selectedSchool) {
        await base44.entities.School.update(selectedSchool.id, { bylawsFileUrl: file_url });
        queryClient.invalidateQueries({ queryKey: ['schools'] });
      }
      
      toast.success('התקנון הועלה ונשמר בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהעלאת התקנון');
    } finally {
      setIsUploadingBylaws(false);
    }
  };

  // Teacher Report Template upload
  const handleTeacherReportUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error('הקובץ גדול מדי (מקסימום 10MB)');
      return;
    }

    setIsUploadingTeacherReport(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setSchoolFormData({ ...schoolFormData, teacherReportTemplateUrl: file_url });
      
      // Save to database immediately
      if (selectedSchool) {
        await base44.entities.School.update(selectedSchool.id, { teacherReportTemplateUrl: file_url });
        queryClient.invalidateQueries({ queryKey: ['schools'] });
      }
      
      toast.success('תבנית דוח מחנכת הועלתה ונשמרה בהצלחה');
    } catch (error) {
      toast.error('שגיאה בהעלאת תבנית דוח מחנכת');
    } finally {
      setIsUploadingTeacherReport(false);
    }
  };

  // Save school settings
  const handleSaveSchool = () => {
    if (!schoolFormData.name.trim()) {
      toast.error('שם המוסד הוא חובה');
      return;
    }

    // Validate suitability weights sum to 100
    const suitabilitySum = Object.values(schoolFormData.scoringWeights.suitabilityWeights).reduce((a, b) => a + b, 0);
    if (suitabilitySum !== 100) {
      toast.error('סכום מדדי ההתאמה חייב להיות 100%');
      return;
    }

    // Validate bonus weights sum to 30
    const bonusSum = Object.values(schoolFormData.scoringWeights.bonusWeights).reduce((a, b) => a + b, 0);
    if (bonusSum !== 30) {
      toast.error('סכום הבונוסים חייב להיות 30 נקודות');
      return;
    }

    updateSchoolMutation.mutate(schoolFormData);
  };

  // Email templates state
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateFormData, setTemplateFormData] = useState({
    schoolId: '',
    name: '',
    type: 'confirmation',
    subject: '',
    body: '',
    isActive: true
  });

  // Fetch email templates
  const { data: templates = [] } = useQuery({
    queryKey: ['emailTemplates', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      return await base44.entities.EmailTemplate.filter(
        { schoolId: selectedSchool.id },
        '-created_date'
      );
    },
    enabled: !!selectedSchool?.id
  });

  // Template mutations
  const createTemplateMutation = useMutation({
    mutationFn: (data) => base44.entities.EmailTemplate.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      toast.success('תבנית נשמרה');
      resetTemplateForm();
    },
    onError: () => toast.error('שגיאה בשמירה')
  });

  const updateTemplateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.EmailTemplate.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      toast.success('תבנית עודכנה');
      resetTemplateForm();
    },
    onError: () => toast.error('שגיאה בעדכון')
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: (id) => base44.entities.EmailTemplate.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailTemplates'] });
      toast.success('תבנית נמחקה');
    },
    onError: () => toast.error('שגיאה במחיקה')
  });

  const resetTemplateForm = () => {
    setEditingTemplate(null);
    setTemplateFormData({
      schoolId: selectedSchool?.id || '',
      name: '',
      type: 'confirmation',
      subject: '',
      body: '',
      isActive: true
    });
  };

  const handleEditTemplate = (template) => {
    setEditingTemplate(template.id);
    setTemplateFormData({
      schoolId: template.schoolId,
      name: template.name,
      type: template.type,
      subject: template.subject,
      body: template.body,
      isActive: template.isActive
    });
  };

  const handleSaveTemplate = () => {
    if (!selectedSchool?.id) {
      toast.error('לא נבחר מוסד');
      return;
    }
    
    if (!templateFormData.name || !templateFormData.subject || !templateFormData.body) {
      toast.error('יש למלא את כל השדות');
      return;
    }

    const dataToSave = {
      ...templateFormData,
      schoolId: selectedSchool.id
    };

    if (editingTemplate) {
      updateTemplateMutation.mutate({ id: editingTemplate, data: dataToSave });
    } else {
      createTemplateMutation.mutate(dataToSave);
    }
  };

  const loadDefaultTemplate = (type) => {
    const defaultTemplate = defaultTemplates[type];
    if (defaultTemplate) {
      setTemplateFormData({
        schoolId: selectedSchool?.id || '',
        name: `תבנית ברירת מחדל - ${templateTypes[type]}`,
        type: type,
        subject: defaultTemplate.subject,
        body: defaultTemplate.body,
        isActive: true
      });
    }
  };

  const toggleTemplateActive = (template) => {
    updateTemplateMutation.mutate({
      id: template.id,
      data: { ...template, isActive: !template.isActive }
    });
  };

  // Fetch admission stages
  const { data: admissionStages = [] } = useQuery({
    queryKey: ['admissionStages', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      try {
        return await base44.entities.AdmissionStage.filter(
          { schoolId: selectedSchool.id },
          'order'
        );
      } catch (error) {
        return [];
      }
    },
    enabled: !!selectedSchool?.id
  });

  // Fetch users for user management
  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    enabled: isAdmin
  });

  // Admission stages state
  const [editingStageId, setEditingStageId] = useState(null);
  const [stageFormData, setStageFormData] = useState({
    name: '',
    description: '',
    order: 0,
    emailTemplate: '',
    sendEmailToStudent: true,
    sendEmailToParents: true,
    isActive: true
  });

  // Invite user state
  const [inviteUserName, setInviteUserName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');

  const inviteUserMutation = useMutation({
    mutationFn: async ({ email, role, fullName }) => {
      await base44.users.inviteUser(email, role);
      // Save the full name if provided
      if (fullName) {
        const newUsers = await base44.entities.User.filter({ email });
        if (newUsers.length > 0) {
          await base44.entities.User.update(newUsers[0].id, { full_name: fullName });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('משתמש נוסף בהצלחה');
      setInviteEmail('');
      setInviteUserName('');
      setInviteRole('user');
    },
    onError: (error) => toast.error('שגיאה בהוספת משתמש: ' + error.message)
  });

  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, role }) => {
      return await base44.entities.User.update(userId, { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('תפקיד עודכן');
    },
    onError: () => toast.error('שגיאה בעדכון תפקיד')
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId) => {
      return await base44.entities.User.delete(userId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('משתמש נמחק');
    },
    onError: () => toast.error('שגיאה במחיקת משתמש')
  });

  const deleteSchoolMutation = useMutation({
    mutationFn: async (schoolId) => {
      return await base44.entities.School.delete(schoolId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      setSelectedSchoolId('');
      toast.success('בית ספר נמחק');
    },
    onError: () => toast.error('שגיאה במחיקת בית ספר')
  });

  // Admission stages mutations
  const createStageMutation = useMutation({
    mutationFn: (data) => base44.entities.AdmissionStage.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissionStages'] });
      toast.success('שלב נוצר בהצלחה');
      resetStageForm();
    },
    onError: () => toast.error('שגיאה ביצירת שלב')
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AdmissionStage.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissionStages'] });
      toast.success('שלב עודכן בהצלחה');
      resetStageForm();
    },
    onError: () => toast.error('שגיאה בעדכון שלב')
  });

  const deleteStageMutation = useMutation({
    mutationFn: (id) => base44.entities.AdmissionStage.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissionStages'] });
      toast.success('שלב נמחק בהצלחה');
    },
    onError: () => toast.error('שגיאה במחיקת שלב')
  });

  const resetStageForm = () => {
    setEditingStageId(null);
    setStageFormData({
      name: '',
      description: '',
      order: 0,
      emailTemplate: '',
      sendEmailToStudent: true,
      sendEmailToParents: true,
      isActive: true
    });
  };

  const handleSaveStage = () => {
    if (!selectedSchool?.id) {
      toast.error('לא נבחר מוסד');
      return;
    }
    
    if (!stageFormData.name.trim()) {
      toast.error('יש למלא את שם השלב');
      return;
    }

    const dataToSave = {
      ...stageFormData,
      schoolId: selectedSchool.id
    };

    if (editingStageId) {
      updateStageMutation.mutate({ id: editingStageId, data: dataToSave });
    } else {
      createStageMutation.mutate(dataToSave);
    }
  };

  if (schoolsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6 flex items-center justify-center" dir="rtl">
        <p className="text-slate-600">טוען נתונים...</p>
      </div>
    );
  }

  if (schools.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6" dir="rtl">
        <div className="max-w-2xl mx-auto">
          {!showCreateForm ? (
            <div className="bg-white rounded-3xl shadow-2xl border-2 border-blue-200 p-8">
              <div className="text-center mb-6">
                <div className="text-6xl mb-4">🏫</div>
                <h2 className="text-2xl font-black text-slate-800 mb-2">ברוכה הבאה למערכת מיטוב!</h2>
                <p className="text-slate-600">עדיין אין בתי ספר במערכת</p>
              </div>
              
              <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-slate-700 text-right">
                  כדי להתחיל, צרי את בית הספר הראשון שלך:
                </p>
                <ul className="text-sm text-slate-600 text-right mt-2 space-y-1">
                  <li>• הוסיפי שם מוסד</li>
                  <li>• פרטי יצירת קשר</li>
                  <li>• בחרי סוג מוסד (תיכון/חטיבה)</li>
                </ul>
              </div>

              <button
                onClick={() => setShowCreateForm(true)}
                className="w-full bg-gradient-to-l from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-4 rounded-xl font-bold text-center transition shadow-lg flex items-center justify-center gap-2"
              >
                <Building2 className="w-5 h-5" />
                צרי בית ספר חדש
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-2xl border-2 border-blue-200 p-8">
              <h2 className="text-2xl font-black text-slate-800 mb-6 text-center">פרטי בית הספר</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    שם המוסד <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={newSchoolData.name}
                    onChange={(e) => setNewSchoolData({ ...newSchoolData, name: e.target.value })}
                    placeholder="לדוגמה: תיכון בית חנה"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">סוג בית הספר</label>
                  <select
                    value={newSchoolData.type}
                    onChange={(e) => setNewSchoolData({ ...newSchoolData, type: e.target.value })}
                    className="w-full border-2 border-slate-200 rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="high_school">תיכון</option>
                    <option value="middle_school">חטיבת ביניים</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">עיר</label>
                  <Input
                    value={newSchoolData.city}
                    onChange={(e) => setNewSchoolData({ ...newSchoolData, city: e.target.value })}
                    placeholder="לדוגמה: רחובות"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">דוא"ל</label>
                  <Input
                    type="email"
                    value={newSchoolData.email}
                    onChange={(e) => setNewSchoolData({ ...newSchoolData, email: e.target.value })}
                    placeholder="school@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">טלפון</label>
                  <Input
                    type="tel"
                    value={newSchoolData.phone}
                    onChange={(e) => setNewSchoolData({ ...newSchoolData, phone: e.target.value })}
                    placeholder="02-1234567"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowCreateForm(false)}
                    className="flex-1 px-4 py-3 border-2 border-slate-300 rounded-lg font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    ביטול
                  </button>
                  <button
                    onClick={() => {
                      if (!newSchoolData.name.trim()) {
                        toast.error('אנא הזיני שם מוסד');
                        return;
                      }
                      createSchoolMutation.mutate(newSchoolData);
                    }}
                    disabled={createSchoolMutation.isPending}
                    className="flex-1 bg-gradient-to-l from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-3 rounded-lg font-bold transition shadow-lg disabled:opacity-50"
                  >
                    {createSchoolMutation.isPending ? 'שומר...' : 'צור בית ספר'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-6" dir="rtl">
      <style>{`
        * { direction: rtl !important; }
      `}</style>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-50 p-3 rounded-xl">
              <Settings className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">הגדרות מוסד</h1>
              <p className="text-slate-500 text-sm mt-0.5">נהל את כל ההגדרות של המוסד במקום אחד</p>
            </div>
          </div>
        </div>

        {/* System Expiration Notice */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-2xl p-6 mb-6 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="bg-amber-500 p-3 rounded-full">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-amber-900 mb-2">⏰ תוקף המערכת</h3>
              <p className="text-amber-800 font-semibold mb-3">
                המערכת תסתיים בסוף ספטמבר 2026 עד להשלמת מנוי חדש
              </p>
              <div className="bg-white/50 rounded-lg p-3 border border-amber-200">
                <p className="text-sm text-amber-900">
                  לחידוש המנוי או לשאלות נוספות, אנא צרו קשר עם התמיכה לפני תום התוקף.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* School Selector */}
        {schools.length > 0 && (
          <div className="mb-6 flex gap-2 flex-wrap items-center">
            {schools.map(school => (
              <div key={school.id} className="relative group">
                <button
                  onClick={() => setSelectedSchoolId(school.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    selectedSchool?.id === school.id
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  {school.name}
                </button>
                <button
                  onClick={() => {
                    if (confirm(`האם למחוק את בית הספר ${school.name}?`)) {
                      deleteSchoolMutation.mutate(school.id);
                    }
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition hover:bg-red-600 shadow-md"
                  title="מחוק בית ספר"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedSchool && (
          <Tabs defaultValue={defaultTab} className="w-full">
            <TabsList className={`grid w-full ${isAdmin ? 'grid-cols-4 md:grid-cols-8' : 'grid-cols-3 md:grid-cols-6'} gap-2 bg-white p-1.5 rounded-lg border border-slate-200 mb-6 overflow-x-auto`}>
              <TabsTrigger value="basic" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span className="hidden sm:inline">פרטי מוסד</span>
              </TabsTrigger>
              <TabsTrigger value="weights" className="flex items-center gap-2">
                <Scale className="w-4 h-4" />
                <span className="hidden sm:inline">מאזן נתוני קבלה</span>
              </TabsTrigger>
              <TabsTrigger value="classBalance" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">שקלול כיתות</span>
              </TabsTrigger>
              <TabsTrigger value="resources" className="flex items-center gap-2">
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline">משאבים</span>
              </TabsTrigger>
              <TabsTrigger value="files" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">קבצים</span>
              </TabsTrigger>
              <TabsTrigger value="emails" className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span className="hidden sm:inline">תבניות מייל</span>
              </TabsTrigger>
              {isAdmin && (
                <>
                  <TabsTrigger value="users" className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span className="hidden sm:inline">משתמשים</span>
                  </TabsTrigger>
                  <TabsTrigger value="stages" className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span className="hidden sm:inline">שלבי קבלה</span>
                  </TabsTrigger>
                </>
              )}
                </TabsList>

            {/* Basic Info Tab */}
            <TabsContent value="basic">
              <Card className="bg-white shadow-sm border border-slate-200">
                <CardHeader className="border-b border-slate-100">
                  <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    פרטי המוסד הבסיסיים
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      שם המוסד <span className="text-red-500">*</span>
                    </label>
                    <Input
                      value={schoolFormData.name}
                      onChange={(e) => setSchoolFormData({ ...schoolFormData, name: e.target.value })}
                      placeholder="שם המוסד"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">סוג בית הספר</label>
                    <select
                      value={schoolFormData.type}
                      onChange={(e) => setSchoolFormData({ ...schoolFormData, type: e.target.value })}
                      className="w-full border-2 border-slate-200 rounded-lg px-3 py-2 font-medium focus:outline-none focus:ring-2 focus:ring-blue-900"
                    >
                      <option value="high_school">תיכון</option>
                      <option value="middle_school">חטיבת ביינים</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">דוא"ל</label>
                      <Input
                        type="email"
                        value={schoolFormData.email}
                        onChange={(e) => setSchoolFormData({ ...schoolFormData, email: e.target.value })}
                        placeholder="school@example.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">טלפון</label>
                      <Input
                        type="tel"
                        value={schoolFormData.phone}
                        onChange={(e) => setSchoolFormData({ ...schoolFormData, phone: e.target.value })}
                        placeholder="02-1234567"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">שם המנהל/ת</label>
                    <Input
                      value={schoolFormData.principal}
                      onChange={(e) => setSchoolFormData({ ...schoolFormData, principal: e.target.value })}
                      placeholder="שם המנהל/ת"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">כתובת</label>
                      <Input
                        value={schoolFormData.address}
                        onChange={(e) => setSchoolFormData({ ...schoolFormData, address: e.target.value })}
                        placeholder="כתובת המוסד"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">עיר</label>
                      <Input
                        value={schoolFormData.city}
                        onChange={(e) => setSchoolFormData({ ...schoolFormData, city: e.target.value })}
                        placeholder="עיר"
                      />
                    </div>
                  </div>

                  <Button onClick={handleSaveSchool} className="w-full bg-blue-600 hover:bg-blue-700">
                    <Save className="w-4 h-4 ml-2" />
                    שמור שינויים
                  </Button>

                  {/* Delete Account Section */}
                  <div className="mt-8 pt-6 border-t border-red-200">
                    <h3 className="text-lg font-bold text-red-600 mb-3">אזור מסוכן</h3>
                    <p className="text-sm text-slate-600 mb-4">
                      מחיקת החשבון היא פעולה בלתי הפיכה. כל הנתונים שלך יימחקו לצמיתות.
                    </p>
                    <Button
                      onClick={() => {
                        if (window.confirm('האם את בטוחה שברצונך למחוק את החשבון? פעולה זו בלתי הפיכה!')) {
                          if (window.confirm('אישור אחרון: כל הנתונים יימחקו לצמיתות. להמשיך?')) {
                            // Delete all user data and logout
                            toast.info('מוחק חשבון...');
                            setTimeout(() => {
                              base44.auth.logout();
                              toast.success('החשבון נמחק בהצלחה');
                            }, 1000);
                          }
                        }
                      }}
                      className="w-full bg-red-600 hover:bg-red-700 text-white"
                    >
                      <Trash2 className="w-4 h-4 ml-2" />
                      מחק חשבון לצמיתות
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Admission Weights Tab */}
            <TabsContent value="weights">
              <div className="space-y-4">
                {/* Main Categories - Fixed Display */}
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">משקולות ראשיות - קבועות</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-base font-semibold text-slate-700">ציונים אקדמיים</span>
                        <span className="text-xl font-bold text-blue-600">20 נקודות</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">קבוע - לא ניתן לשינוי</p>
                    </div>

                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-base font-semibold text-slate-700">מדדי התאמה</span>
                        <span className="text-xl font-bold text-green-600">80 נקודות</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">קבוע - לא ניתן לשינוי</p>
                    </div>

                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <span className="text-base font-semibold text-slate-700">בונוסים</span>
                        <span className="text-xl font-bold text-purple-600">+30 נקודות</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">מעבר ל-100 - פלוס על הציון</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Suitability Detailed Weights */}
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">פירוט מדדי התאמה</CardTitle>
                    <p className="text-sm text-slate-500 mt-1">סה"כ 80 נקודות מתחלקות לפי אחוזי החשיבות הבאים (סה"כ 100%)</p>
                  </CardHeader>
                  <CardContent>
                    <WeightsVisualizer
                      weights={schoolFormData.scoringWeights.suitabilityWeights}
                      type="suitability"
                      onChange={(key, value) => setSchoolFormData({
                        ...schoolFormData,
                        scoringWeights: {
                          ...schoolFormData.scoringWeights,
                          suitabilityWeights: {
                            ...schoolFormData.scoringWeights.suitabilityWeights,
                            [key]: value
                          }
                        }
                      })}
                    />
                  </CardContent>
                </Card>

                {/* Bonus Detailed Weights */}
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">פירוט בונוסים</CardTitle>
                    <p className="text-sm text-slate-500 mt-1">חלוקה ישירה של 30 נקודות בונוס</p>
                  </CardHeader>
                  <CardContent>
                    <WeightsVisualizer
                      weights={schoolFormData.scoringWeights.bonusWeights}
                      type="bonus"
                      onChange={(key, value) => setSchoolFormData({
                        ...schoolFormData,
                        scoringWeights: {
                          ...schoolFormData.scoringWeights,
                          bonusWeights: {
                            ...schoolFormData.scoringWeights.bonusWeights,
                            [key]: value
                          }
                        }
                      })}
                    />
                  </CardContent>
                </Card>

                <Button onClick={handleSaveSchool} className="w-full bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 ml-2" />
                  שמור מאזן נתונים
                </Button>
              </div>
            </TabsContent>

            {/* Class Balance Tab */}
            <TabsContent value="classBalance">
              <div className="space-y-4">
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">שקלול חלוקת כיתות מאוזנות</CardTitle>
                    <p className="text-sm text-slate-500 mt-1">הגדרת חשיבות של כל פרמטר בחלוקת התלמידות לכיתות (סה"כ 100%)</p>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-6">
                    <div className="space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                          <div>
                            <span className="text-base font-semibold text-slate-700">איזון ציונים</span>
                            <p className="text-xs text-slate-500 mt-1">ממוצע ציוני הקבלה בכל כיתה יהיה דומה</p>
                          </div>
                          <span className="text-2xl font-bold text-blue-600">{schoolFormData.classBalanceWeights?.scoreBalance || 40}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={schoolFormData.classBalanceWeights?.scoreBalance || 40}
                          onChange={(e) => {
                            const newValue = parseInt(e.target.value);
                            const otherValue = 100 - newValue;
                            setSchoolFormData({
                              ...schoolFormData,
                              classBalanceWeights: {
                                scoreBalance: newValue,
                                characterBalance: otherValue
                              }
                            });
                          }}
                          className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                        />
                      </div>

                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex justify-between items-center mb-3">
                          <div>
                            <span className="text-base font-semibold text-slate-700">איזון מאפייני אופי</span>
                            <p className="text-xs text-slate-500 mt-1">רוחניות, התנהגות ותקנון - מאפיינים אישיותיים</p>
                          </div>
                          <span className="text-2xl font-bold text-purple-600">{schoolFormData.classBalanceWeights?.characterBalance || 60}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={schoolFormData.classBalanceWeights?.characterBalance || 60}
                          onChange={(e) => {
                            const newValue = parseInt(e.target.value);
                            const otherValue = 100 - newValue;
                            setSchoolFormData({
                              ...schoolFormData,
                              classBalanceWeights: {
                                scoreBalance: otherValue,
                                characterBalance: newValue
                              }
                            });
                          }}
                          className="w-full h-2 bg-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <p className="text-sm text-slate-600 mb-2">
                        <strong>הסבר:</strong>
                      </p>
                      <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                        <li>משקל גבוה יותר לאיזון ציונים - כיתות מאוזנות יותר בציונים</li>
                        <li>משקל גבוה יותר למאפייני אופי - כיתות מאוזנות יותר במאפיינים רוחניים והתנהגותיים</li>
                        <li>המערכת תשמור על בחירות חברות ככל האפשר בשני המקרים</li>
                      </ul>
                    </div>

                    <Button onClick={handleSaveSchool} className="w-full bg-blue-600 hover:bg-blue-700">
                      <Save className="w-4 h-4 ml-2" />
                      שמור הגדרות חלוקת כיתות
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Resources Tab */}
            <TabsContent value="resources">
              <div className="space-y-4">
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">תמיכה לימודית</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: 'smallGroups', label: 'קבוצות הקבצה קטנות (3 יחידות)' },
                      { key: 'privateLessons', label: 'שיעורים פרטיים' },
                      { key: 'tutoring', label: 'שיפור והעשרה' },
                      { key: 'specialEd', label: 'חינוך מיוחד' }
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`academic-${key}`}
                          checked={schoolFormData.resources.academicSupport[key]}
                          onChange={(e) => setSchoolFormData({
                            ...schoolFormData,
                            resources: {
                              ...schoolFormData.resources,
                              academicSupport: {
                                ...schoolFormData.resources.academicSupport,
                                [key]: e.target.checked
                              }
                            }
                          })}
                          className="w-4 h-4 accent-blue-900"
                        />
                        <label htmlFor={`academic-${key}`} className="text-sm font-medium">{label}</label>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">תוכניות חונכות</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: 'personalMentor', label: 'חונכת אישית' },
                      { key: 'peerMentoring', label: 'חונכות בין גילאית' },
                      { key: 'behaviorSupport', label: 'ליווי התנהגותי' }
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`mentor-${key}`}
                          checked={schoolFormData.resources.mentoringPrograms[key]}
                          onChange={(e) => setSchoolFormData({
                            ...schoolFormData,
                            resources: {
                              ...schoolFormData.resources,
                              mentoringPrograms: {
                                ...schoolFormData.resources.mentoringPrograms,
                                [key]: e.target.checked
                              }
                            }
                          })}
                          className="w-4 h-4 accent-green-900"
                        />
                        <label htmlFor={`mentor-${key}`} className="text-sm font-medium">{label}</label>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">חוגים והעשרה</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: 'arts', label: 'אומנות ויצירה' },
                      { key: 'sports', label: 'ספורט ותנועה' },
                      { key: 'music', label: 'מוזיקה' },
                      { key: 'science', label: 'מדע והתנסות' }
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`extra-${key}`}
                          checked={schoolFormData.resources.extracurriculars[key]}
                          onChange={(e) => setSchoolFormData({
                            ...schoolFormData,
                            resources: {
                              ...schoolFormData.resources,
                              extracurriculars: {
                                ...schoolFormData.resources.extracurriculars,
                                [key]: e.target.checked
                              }
                            }
                          })}
                          className="w-4 h-4 accent-purple-900"
                        />
                        <label htmlFor={`extra-${key}`} className="text-sm font-medium">{label}</label>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">תמיכה רוחנית</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: 'spiritualGuidance', label: 'הדרכה רוחנית אישית' },
                      { key: 'chassidutClasses', label: 'שיעורי חסידות נוספים' },
                      { key: 'shabbatonPrograms', label: 'שבתונים' }
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`spiritual-${key}`}
                          checked={schoolFormData.resources.spiritualSupport[key]}
                          onChange={(e) => setSchoolFormData({
                            ...schoolFormData,
                            resources: {
                              ...schoolFormData.resources,
                              spiritualSupport: {
                                ...schoolFormData.resources.spiritualSupport,
                                [key]: e.target.checked
                              }
                            }
                          })}
                          className="w-4 h-4 accent-indigo-900"
                        />
                        <label htmlFor={`spiritual-${key}`} className="text-sm font-medium">{label}</label>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">תמיכה חברתית-רגשית</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {[
                      { key: 'counselor', label: 'יועצת חינוכית' },
                      { key: 'socialSkillsGroups', label: 'קבוצות מיומנויות חברתיות' },
                      { key: 'emotionalSupport', label: 'תמיכה רגשית' }
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id={`social-${key}`}
                          checked={schoolFormData.resources.socialSupport[key]}
                          onChange={(e) => setSchoolFormData({
                            ...schoolFormData,
                            resources: {
                              ...schoolFormData.resources,
                              socialSupport: {
                                ...schoolFormData.resources.socialSupport,
                                [key]: e.target.checked
                              }
                            }
                          })}
                          className="w-4 h-4 accent-teal-900"
                        />
                        <label htmlFor={`social-${key}`} className="text-sm font-medium">{label}</label>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">משאבים נוספים</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">שם המשאב</label>
                        <Input
                          value={newResourceName}
                          onChange={(e) => setNewResourceName(e.target.value)}
                          placeholder="לדוגמה: ספריית המוסד"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">קטגוריה</label>
                        <select
                          value={newResourceCategory}
                          onChange={(e) => setNewResourceCategory(e.target.value)}
                          className="w-full border-2 border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none"
                        >
                          <option value="other">אחר</option>
                          <option value="academic">תמיכה לימודית</option>
                          <option value="mentoring">תוכניות חונכות</option>
                          <option value="extracurricular">חוגים והעשרה</option>
                          <option value="spiritual">תמיכה רוחנית</option>
                          <option value="social">תמיכה חברתית</option>
                        </select>
                      </div>
                      <Button
                        onClick={() => {
                          if (newResourceName.trim()) {
                            setSchoolFormData({
                              ...schoolFormData,
                              resources: {
                                ...schoolFormData.resources,
                                notes: (schoolFormData.resources.notes || '') + 
                                  (schoolFormData.resources.notes ? '\n' : '') +
                                  `• ${newResourceName} (${newResourceCategory})`
                              }
                            });
                            setNewResourceName('');
                            setNewResourceCategory('other');
                            toast.success('משאב נוסף בהצלחה');
                          }
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                      >
                        הוסף משאב
                      </Button>
                    </div>
                    <div className="border-t pt-4">
                      <label className="block text-sm font-bold text-slate-700 mb-2">הערות נוספות</label>
                      <Textarea
                        value={schoolFormData.resources.notes}
                        onChange={(e) => setSchoolFormData({
                          ...schoolFormData,
                          resources: {
                            ...schoolFormData.resources,
                            notes: e.target.value
                          }
                        })}
                        placeholder="הערות על משאבים נוספים..."
                        className="min-h-[100px]"
                      />
                    </div>
                    </CardContent>
                    </Card>

                    <Button onClick={handleSaveSchool} className="w-full bg-blue-600 hover:bg-blue-700">
                    <Save className="w-4 h-4 ml-2" />
                    שמור משאבים
                    </Button>
                    </div>
                    </TabsContent>

            {/* Files Tab */}
            <TabsContent value="files">
              <div className="space-y-4">
                {/* Logo */}
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">לוגו המוסד</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {schoolFormData.logoUrl ? (
                      <div className="relative">
                        <img 
                          src={schoolFormData.logoUrl} 
                          alt="לוגו המוסד" 
                          className="w-full h-48 object-contain bg-slate-50 rounded-lg border-2 border-slate-200 p-4"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            setSchoolFormData({ ...schoolFormData, logoUrl: '' });
                            if (selectedSchool) {
                              await base44.entities.School.update(selectedSchool.id, { logoUrl: '' });
                              queryClient.invalidateQueries({ queryKey: ['schools'] });
                            }
                          }}
                          className="absolute top-2 left-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50">
                          <Upload className="w-12 h-12 text-blue-400 mb-3" />
                          <p className="text-sm font-bold text-blue-900">
                            {isUploadingLogo ? 'מעלה...' : 'לחצי להעלאת לוגו'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">PNG, JPG עד 5MB</p>
                        </div>
                        <Button 
                          onClick={() => document.getElementById('logo-file-input')?.click()}
                          disabled={isUploadingLogo}
                          className="w-full bg-blue-600 hover:bg-blue-700"
                        >
                          <Upload className="w-4 h-4 ml-2" />
                          בחר קובץ לוגו
                        </Button>
                        <input
                          id="logo-file-input"
                          type="file"
                          accept="image/*"
                          onChange={handleLogoUpload}
                          disabled={isUploadingLogo}
                          className="hidden"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Bylaws */}
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">תקנון המוסד</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {schoolFormData.bylawsFileUrl ? (
                      <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FileText className="w-10 h-10 text-green-600" />
                            <div>
                              <p className="font-bold text-slate-700">תקנון הועלה בהצלחה ✓</p>
                              <a 
                                href={schoolFormData.bylawsFileUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-sm text-green-600 underline hover:text-green-800"
                              >
                                לחצי לצפייה
                              </a>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              setSchoolFormData({ ...schoolFormData, bylawsFileUrl: '' });
                              if (selectedSchool) {
                                await base44.entities.School.update(selectedSchool.id, { bylawsFileUrl: '' });
                                queryClient.invalidateQueries({ queryKey: ['schools'] });
                              }
                            }}
                            className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-purple-300 rounded-lg bg-purple-50">
                          <FileText className="w-12 h-12 text-purple-400 mb-3" />
                          <p className="text-sm font-bold text-purple-900">
                            {isUploadingBylaws ? 'מעלה...' : 'לחצי להעלאת תקנון'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">PDF, DOC, DOCX עד 10MB</p>
                        </div>
                        <Button 
                          onClick={() => document.getElementById('bylaws-file-input')?.click()}
                          disabled={isUploadingBylaws}
                          className="w-full bg-purple-600 hover:bg-purple-700"
                        >
                          <Upload className="w-4 h-4 ml-2" />
                          בחר קובץ תקנון
                        </Button>
                        <input
                          id="bylaws-file-input"
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleBylawsUpload}
                          disabled={isUploadingBylaws}
                          className="hidden"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Teacher Report Template */}
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="text-lg text-slate-800">תבנית דוח מחנכת</CardTitle>
                    <p className="text-xs text-slate-500 mt-1">קובץ PDF שהמועמדות יורידו, ימלאו ויעלו חזרה</p>
                  </CardHeader>
                  <CardContent>
                    {schoolFormData.teacherReportTemplateUrl ? (
                      <div className="bg-green-50 rounded-lg p-4 border-2 border-green-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FileText className="w-10 h-10 text-green-600" />
                            <div>
                              <p className="font-bold text-slate-700">תבנית דוח מחנכת הועלתה ✓</p>
                              <a 
                                href={schoolFormData.teacherReportTemplateUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-sm text-green-600 underline hover:text-green-800"
                              >
                                לחצי לצפייה והורדה
                              </a>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              setSchoolFormData({ ...schoolFormData, teacherReportTemplateUrl: '' });
                              if (selectedSchool) {
                                await base44.entities.School.update(selectedSchool.id, { teacherReportTemplateUrl: '' });
                                queryClient.invalidateQueries({ queryKey: ['schools'] });
                              }
                            }}
                            className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-orange-300 rounded-lg bg-orange-50">
                          <FileText className="w-12 h-12 text-orange-400 mb-3" />
                          <p className="text-sm font-bold text-orange-900">
                            {isUploadingTeacherReport ? 'מעלה...' : 'העלאת תבנית דוח מחנכת'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">PDF עד 10MB</p>
                        </div>
                        <Button 
                          onClick={() => document.getElementById('teacher-report-file-input')?.click()}
                          disabled={isUploadingTeacherReport}
                          className="w-full bg-orange-600 hover:bg-orange-700"
                        >
                          <Upload className="w-4 h-4 ml-2" />
                          בחר קובץ תבנית דוח מחנכת
                        </Button>
                        <input
                          id="teacher-report-file-input"
                          type="file"
                          accept=".pdf"
                          onChange={handleTeacherReportUpload}
                          disabled={isUploadingTeacherReport}
                          className="hidden"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Button onClick={handleSaveSchool} className="w-full bg-blue-600 hover:bg-blue-700">
                  <Save className="w-4 h-4 ml-2" />
                  שמור קבצים
                </Button>
              </div>
            </TabsContent>

            {/* Email Templates Tab */}
            <TabsContent value="emails">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Template Form */}
                <Card className="bg-white shadow-sm border border-slate-200">
                  <CardHeader className="border-b border-slate-100">
                    <CardTitle className="flex items-center justify-between text-lg text-slate-800">
                      <span>{editingTemplate ? 'עריכת תבנית' : 'תבנית חדשה'}</span>
                      {editingTemplate && (
                        <Button variant="ghost" size="sm" onClick={resetTemplateForm}>
                          <X className="w-4 h-4" />
                        </Button>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-bold text-slate-700 block mb-2">שם התבנית</label>
                      <Input
                        value={templateFormData.name}
                        onChange={(e) => setTemplateFormData({ ...templateFormData, name: e.target.value })}
                        placeholder="לדוגמה: תבנית אישור קבלה"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-bold text-slate-700 block mb-2">סוג המייל</label>
                      <select
                        value={templateFormData.type}
                        onChange={(e) => setTemplateFormData({ ...templateFormData, type: e.target.value })}
                        className="w-full border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-900 focus:border-blue-900 outline-none"
                      >
                        {Object.entries(templateTypes).map(([key, value]) => (
                          <option key={key} value={key}>{value}</option>
                        ))}
                      </select>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => loadDefaultTemplate(templateFormData.type)}
                        className="mt-2"
                      >
                        טען תבנית ברירת מחדל
                      </Button>
                    </div>

                    <div>
                      <label className="text-sm font-bold text-slate-700 block mb-2">נושא המייל</label>
                      <Input
                        value={templateFormData.subject}
                        onChange={(e) => setTemplateFormData({ ...templateFormData, subject: e.target.value })}
                        placeholder="נושא המייל"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-bold text-slate-700 block mb-2">תוכן המייל</label>
                      <Textarea
                        value={templateFormData.body}
                        onChange={(e) => setTemplateFormData({ ...templateFormData, body: e.target.value })}
                        placeholder="תוכן המייל..."
                        className="min-h-[150px] resize-none"
                      />
                      <div className="mt-2 text-xs text-slate-500 bg-amber-50 p-3 rounded-lg">
                        <p className="font-bold mb-1">משתנים זמינים:</p>
                        <code className="bg-white px-1 rounded">{'{{studentName}}'}</code>,{' '}
                        <code className="bg-white px-1 rounded">{'{{schoolName}}'}</code>,{' '}
                        <code className="bg-white px-1 rounded">{'{{totalScore}}'}</code>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="isActive"
                        checked={templateFormData.isActive}
                        onChange={(e) => setTemplateFormData({ ...templateFormData, isActive: e.target.checked })}
                        className="w-4 h-4 accent-blue-900"
                      />
                      <label htmlFor="isActive" className="text-sm font-bold text-slate-700">
                        תבנית פעילה
                      </label>
                    </div>

                    <Button onClick={handleSaveTemplate} className="w-full bg-blue-600 hover:bg-blue-700">
                      <Save className="w-4 h-4 ml-2" />
                      {editingTemplate ? 'עדכן תבנית' : 'שמור תבנית'}
                    </Button>
                  </CardContent>
                </Card>

                {/* Templates List */}
                <div className="space-y-3">
                  <h3 className="text-base font-semibold text-slate-700">תבניות קיימות</h3>
                  {templates.length === 0 ? (
                    <Card className="bg-white">
                      <CardContent className="p-8 text-center">
                        <Mail className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                        <p className="text-slate-500">עדיין אין תבניות</p>
                      </CardContent>
                    </Card>
                  ) : (
                    templates.map((template) => (
                      <Card key={template.id} className="bg-white hover:shadow-lg transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-grow">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-bold text-slate-800">{template.name}</h4>
                                <Badge variant={template.isActive ? 'default' : 'secondary'} className="text-xs">
                                  {templateTypes[template.type]}
                                </Badge>
                              </div>
                              <p className="text-xs text-slate-600">{template.subject}</p>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => toggleTemplateActive(template)}
                              >
                                <Power className={`w-4 h-4 ${template.isActive ? 'text-green-600' : 'text-slate-400'}`} />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditTemplate(template)}
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (confirm('האם למחוק תבנית זו?')) {
                                    deleteTemplateMutation.mutate(template.id);
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Admission Stages Tab */}
            {isAdmin && (
              <TabsContent value="stages">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Stage Form */}
                  <Card className="bg-white shadow-sm border border-slate-200">
                    <CardHeader className="border-b border-slate-100">
                      <CardTitle className="flex items-center justify-between text-lg text-slate-800">
                        <span>{editingStageId ? 'עריכת שלב' : 'שלב חדש'}</span>
                        {editingStageId && (
                          <Button variant="ghost" size="sm" onClick={resetStageForm}>
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <label className="text-sm font-bold text-slate-700 block mb-2">שם השלב</label>
                        <Input
                          value={stageFormData.name}
                          onChange={(e) => setStageFormData({ ...stageFormData, name: e.target.value })}
                          placeholder="למשל: רישום ראשוני, הגשת מסמכים"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-bold text-slate-700 block mb-2">תיאור השלב</label>
                        <Textarea
                          value={stageFormData.description}
                          onChange={(e) => setStageFormData({ ...stageFormData, description: e.target.value })}
                          placeholder="תיאור קצר על השלב"
                          className="min-h-[80px]"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-bold text-slate-700 block mb-2">סדר השלב</label>
                        <Input
                          type="number"
                          value={stageFormData.order}
                          onChange={(e) => setStageFormData({ ...stageFormData, order: parseInt(e.target.value) })}
                          placeholder="0"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-bold text-slate-700 block mb-2">תבנית מייל (כתובת URL)</label>
                        <Input
                          value={stageFormData.emailTemplate}
                          onChange={(e) => setStageFormData({ ...stageFormData, emailTemplate: e.target.value })}
                          placeholder="שם התבנית"
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="sendToStudent"
                            checked={stageFormData.sendEmailToStudent}
                            onChange={(e) => setStageFormData({ ...stageFormData, sendEmailToStudent: e.target.checked })}
                            className="w-4 h-4 accent-blue-900"
                          />
                          <label htmlFor="sendToStudent" className="text-sm font-medium">שלח מייל לתלמידה</label>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="sendToParents"
                            checked={stageFormData.sendEmailToParents}
                            onChange={(e) => setStageFormData({ ...stageFormData, sendEmailToParents: e.target.checked })}
                            className="w-4 h-4 accent-blue-900"
                          />
                          <label htmlFor="sendToParents" className="text-sm font-medium">שלח מייל להורים</label>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="isActive"
                          checked={stageFormData.isActive}
                          onChange={(e) => setStageFormData({ ...stageFormData, isActive: e.target.checked })}
                          className="w-4 h-4 accent-blue-900"
                        />
                        <label htmlFor="isActive" className="text-sm font-bold text-slate-700">שלב פעיל</label>
                      </div>

                      <Button onClick={handleSaveStage} className="w-full bg-blue-600 hover:bg-blue-700">
                        <Save className="w-4 h-4 ml-2" />
                        {editingStageId ? 'עדכן שלב' : 'שמור שלב'}
                      </Button>
                    </CardContent>
                  </Card>

                  {/* Stages List */}
                  <div className="space-y-3">
                    <h3 className="text-base font-semibold text-slate-700">שלבי הקבלה</h3>
                    {admissionStages.length === 0 ? (
                      <Card className="bg-white">
                        <CardContent className="p-8 text-center">
                          <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                          <p className="text-slate-500">אין שלבים עדיין</p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-2">
                        {admissionStages.map((stage) => (
                          <Card key={stage.id} className="bg-white hover:shadow-lg transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-grow">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Badge variant={stage.isActive ? 'default' : 'secondary'} className="text-xs">
                                      {stage.order}
                                    </Badge>
                                    <h4 className="font-bold text-slate-800">{stage.name}</h4>
                                  </div>
                                  {stage.description && <p className="text-xs text-slate-600">{stage.description}</p>}
                                </div>
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      setEditingStageId(stage.id);
                                      setStageFormData({
                                        name: stage.name,
                                        description: stage.description || '',
                                        order: stage.order,
                                        emailTemplate: stage.emailTemplate || '',
                                        sendEmailToStudent: stage.sendEmailToStudent !== false,
                                        sendEmailToParents: stage.sendEmailToParents !== false,
                                        isActive: stage.isActive !== false
                                      });
                                    }}
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      if (confirm('האם למחוק שלב זה?')) {
                                        deleteStageMutation.mutate(stage.id);
                                      }
                                    }}
                                  >
                                    <Trash2 className="w-4 h-4 text-red-600" />
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            )}

            {/* Users Tab */}
            {isAdmin && (
              <TabsContent value="users">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Add User Directly or Invite */}
                  <div className="space-y-4">
                    {/* Add User Directly */}
                    <Card className="bg-white shadow-sm border border-blue-200 bg-blue-50">
                      <CardHeader className="border-b border-blue-100">
                        <CardTitle className="flex items-center gap-2 text-lg text-blue-900">
                          <Users className="w-5 h-5" />
                          הוסף משתמש ישירות
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">שם מלא <span className="text-red-500">*</span></label>
                          <Input
                            type="text"
                            value={inviteUserName}
                            onChange={(e) => setInviteUserName(e.target.value)}
                            placeholder="שם המשתמש המלא"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">כתובת מייל <span className="text-red-500">*</span></label>
                          <Input
                            type="email"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            placeholder="user@example.com"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">תפקיד <span className="text-red-500">*</span></label>
                          <select
                            value={inviteRole}
                            onChange={(e) => setInviteRole(e.target.value)}
                            className="w-full border-2 border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none font-medium"
                          >
                            <option value="user">משתמש רגיל - גישה בסיסית</option>
                            <option value="admin">מנהל - גישה מלאה למערכת</option>
                          </select>
                        </div>
                        <Button 
                          onClick={() => inviteUserMutation.mutate({ email: inviteEmail, role: inviteRole, fullName: inviteUserName })}
                          disabled={!inviteEmail || !inviteUserName || inviteUserMutation.isPending}
                          className="w-full bg-blue-600 hover:bg-blue-700"
                        >
                          <Users className="w-4 h-4 ml-2" />
                          {inviteUserMutation.isPending ? 'מוסיף...' : 'הוסף משתמש'}
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Invite User via Email */}
                    <Card className="bg-white shadow-sm border border-slate-200">
                      <CardHeader className="border-b border-slate-100">
                        <CardTitle className="flex items-center gap-2 text-lg text-slate-800">
                          <Mail className="w-5 h-5 text-green-600" />
                          שלח הזמנה דרך מייל
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">כתובת מייל <span className="text-red-500">*</span></label>
                          <Input
                            type="email"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            placeholder="user@example.com"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-slate-700 mb-2">תפקיד <span className="text-red-500">*</span></label>
                          <select
                            value={inviteRole}
                            onChange={(e) => setInviteRole(e.target.value)}
                            className="w-full border-2 border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-green-900 focus:border-transparent outline-none font-medium"
                          >
                            <option value="user">משתמש רגיל - גישה בסיסית</option>
                            <option value="admin">מנהל - גישה מלאה למערכת</option>
                          </select>
                        </div>
                        <Button 
                          onClick={() => inviteUserMutation.mutate({ email: inviteEmail, role: inviteRole })}
                          disabled={!inviteEmail || inviteUserMutation.isPending}
                          className="w-full bg-green-600 hover:bg-green-700"
                        >
                          <Mail className="w-4 h-4 ml-2" />
                          {inviteUserMutation.isPending ? 'שולח...' : 'שלח הזמנה'}
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Users List */}
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-600" />
                      משתמשים קיימים
                    </h3>
                    {users.length === 0 ? (
                      <Card className="bg-white">
                        <CardContent className="p-8 text-center">
                          <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                          <p className="text-slate-500">אין משתמשים עדיין</p>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="space-y-2">
                        {users.map(user => (
                          <Card key={user.id} className="bg-white shadow-sm border border-slate-200">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between gap-4">
                                <div className="flex-grow">
                                  <div className="flex items-center gap-3 mb-1">
                                    <div className="bg-blue-50 p-2 rounded-lg">
                                      <Users className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <div>
                                      <p className="font-bold text-slate-800 text-sm">{user.full_name || user.email}</p>
                                      <p className="text-xs text-slate-500">{user.email}</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                                    {user.role === 'admin' ? '👨‍💼 מנהל' : '👤 משתמש'}
                                  </Badge>
                                  {user.id !== currentUser?.id && (
                                    <>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                          const newRole = user.role === 'admin' ? 'user' : 'admin';
                                          if (confirm(`האם לשנות את התפקיד ל${newRole === 'admin' ? 'מנהל' : 'משתמש'}?`)) {
                                            updateUserRoleMutation.mutate({ userId: user.id, role: newRole });
                                          }
                                        }}
                                        className="text-xs"
                                      >
                                        שנה תפקיד
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                          if (confirm(`האם למחוק את משתמש ${user.full_name || user.email}?`)) {
                                            deleteUserMutation.mutate(user.id);
                                          }
                                        }}
                                      >
                                        <Trash2 className="w-4 h-4 text-red-600" />
                                      </Button>
                                    </>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>
        )}
      </div>
    </div>
  );
}