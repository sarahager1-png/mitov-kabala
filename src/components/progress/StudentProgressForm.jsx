import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Save, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function StudentProgressForm({ school, registrations, onClose }) {
  const queryClient = useQueryClient();
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({
    academicPerformance: { chassidut: 80, hebrew: 80, english: 80, math: 80, science: 80 },
    attendance: { totalDays: 20, presentDays: 18, absentDays: 1, lateDays: 1 },
    behaviorNotes: [],
    disciplineIssues: [],
    supportNotes: '',
    supportLevel: 'none',
    concerns: [],
    strengths: [],
    nextSteps: ''
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.StudentProgress.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progressRecords'] });
      toast.success('דוח התקדמות נשמר בהצלחה');
      onClose();
    },
    onError: (error) => {
      toast.error('שגיאה בשמירת הדוח: ' + error.message);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedStudent) {
      toast.error('בחר תלמידה');
      return;
    }

    const average = (
      formData.academicPerformance.chassidut +
      formData.academicPerformance.hebrew +
      formData.academicPerformance.english +
      formData.academicPerformance.math +
      formData.academicPerformance.science
    ) / 5;

    const attendancePercentage = formData.attendance.totalDays > 0
      ? Math.round((formData.attendance.presentDays / formData.attendance.totalDays) * 100)
      : 0;

    const dataToSave = {
      schoolId: school?.id,
      registrationId: selectedStudent.id,
      studentName: selectedStudent.studentName,
      studentId: selectedStudent.studentId,
      reportDate: new Date().toISOString().split('T')[0],
      academicPerformance: {
        ...formData.academicPerformance,
        average
      },
      attendance: {
        ...formData.attendance,
        attendancePercentage
      },
      behaviorNotes: formData.behaviorNotes,
      disciplineIssues: formData.disciplineIssues,
      supportNotes: formData.supportNotes,
      supportLevel: formData.supportLevel,
      concerns: formData.concerns,
      strengths: formData.strengths,
      nextSteps: formData.nextSteps,
      reviewStatus: 'pending'
    };

    saveMutation.mutate(dataToSave);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto" dir="rtl">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full my-8">
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 p-6 flex justify-between items-center">
          <h2 className="text-2xl font-black text-white">📋 הוסף דוח התקדמות</h2>
          <button onClick={onClose} className="text-white hover:opacity-70">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">בחר תלמידה</label>
            <Select
              value={selectedStudent?.id || ''}
              onValueChange={(val) => {
                const student = registrations.find(r => r.id === val);
                setSelectedStudent(student);
              }}
            >
              <SelectTrigger className="w-full dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                <SelectValue placeholder="בחר תלמידה..." />
              </SelectTrigger>
              <SelectContent>
                {registrations.map(reg => (
                  <SelectItem key={reg.id} value={reg.id}>{reg.studentName}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedStudent && (
            <>
              {/* Academic Performance */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-bold text-blue-900 mb-4">📚 ביצוע אקדמי</h3>
                <div className="space-y-3">
                  {['chassidut', 'hebrew', 'english', 'math', 'science'].map(subject => (
                    <div key={subject}>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {subject === 'chassidut' && 'חסידות'}
                        {subject === 'hebrew' && 'עברית'}
                        {subject === 'english' && 'אנגלית'}
                        {subject === 'math' && 'מתמטיקה'}
                        {subject === 'science' && 'מדעים'}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={formData.academicPerformance[subject]}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          academicPerformance: { ...prev.academicPerformance, [subject]: parseInt(e.target.value) }
                        }))}
                        className="w-full"
                      />
                      <span className="text-sm font-bold text-blue-900">{formData.academicPerformance[subject]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Attendance */}
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-bold text-purple-900 mb-4">📅 נוכחות</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">סה"כ ימים</label>
                    <input
                      type="number"
                      value={formData.attendance.totalDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        attendance: { ...prev.attendance, totalDays: parseInt(e.target.value) }
                      }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ימי נוכחות</label>
                    <input
                      type="number"
                      value={formData.attendance.presentDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        attendance: { ...prev.attendance, presentDays: parseInt(e.target.value) }
                      }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ימי היעדרות</label>
                    <input
                      type="number"
                      value={formData.attendance.absentDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        attendance: { ...prev.attendance, absentDays: parseInt(e.target.value) }
                      }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ימים מאוחר</label>
                    <input
                      type="number"
                      value={formData.attendance.lateDays}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        attendance: { ...prev.attendance, lateDays: parseInt(e.target.value) }
                      }))}
                      className="w-full border border-slate-200 rounded-lg px-3 py-2"
                    />
                  </div>
                </div>
              </div>

              {/* Concerns & Support Level */}
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                <h3 className="font-bold text-red-900 dark:text-red-300 mb-4">🚨 סוגיות וסטטוס תמיכה</h3>
                <div className="mb-4">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">רמת התמיכה</label>
                  <Select value={formData.supportLevel} onValueChange={(val) => setFormData(prev => ({ ...prev, supportLevel: val }))}>
                    <SelectTrigger className="w-full dark:bg-slate-700 dark:border-slate-600 dark:text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">אין צורך בתמיכה</SelectItem>
                      <SelectItem value="monitor">פיקוח</SelectItem>
                      <SelectItem value="intervention">התערבות</SelectItem>
                      <SelectItem value="intensive">התערבות אינטנסיבית</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">סוגיות</label>
                  <div className="space-y-2">
                    {['academic', 'attendance', 'behavior', 'social', 'emotional', 'health'].map(concern => (
                      <label key={concern} className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formData.concerns.includes(concern)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({ ...prev, concerns: [...prev.concerns, concern] }));
                            } else {
                              setFormData(prev => ({ ...prev, concerns: prev.concerns.filter(c => c !== concern) }));
                            }
                          }}
                          className="w-4 h-4"
                        />
                        <span className="text-sm">
                          {concern === 'academic' && 'אקדמי'}
                          {concern === 'attendance' && 'נוכחות'}
                          {concern === 'behavior' && 'התנהגות'}
                          {concern === 'social' && 'חברתי'}
                          {concern === 'emotional' && 'רגשי'}
                          {concern === 'health' && 'בריאות'}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">הערות על התמיכה</label>
                <textarea
                  value={formData.supportNotes}
                  onChange={(e) => setFormData(prev => ({ ...prev, supportNotes: e.target.value }))}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="תיאור הערות, התערבויות שננקטו וכו'"
                />
              </div>

              {/* Next Steps */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">צעדים הבאים</label>
                <textarea
                  value={formData.nextSteps}
                  onChange={(e) => setFormData(prev => ({ ...prev, nextSteps: e.target.value }))}
                  className="w-full border-2 border-slate-200 rounded-lg px-4 py-2 h-20 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  placeholder="תוכנית ההמשך ויעדים לדוח הבא"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="w-full bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-black transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {saveMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    שומר...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    שמור דוח
                  </>
                )}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}