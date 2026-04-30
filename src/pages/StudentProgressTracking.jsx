import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, TrendingUp, Users, Calendar, Zap } from 'lucide-react';
import StudentProgressForm from '@/components/progress/StudentProgressForm';

export default function StudentProgressTracking() {
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [filterConcern, setFilterConcern] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      return await base44.entities.Registration.filter({
        schoolId: selectedSchool.id,
        applicationStage: 'accepted_final'
      }, '-created_date');
    },
    enabled: !!selectedSchool?.id
  });

  const { data: progressRecords = [] } = useQuery({
    queryKey: ['progressRecords', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      return await base44.entities.StudentProgress.filter({
        schoolId: selectedSchool.id
      }, '-reportDate');
    },
    enabled: !!selectedSchool?.id
  });

  if (currentUser && currentUser.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4" dir="rtl">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-black text-slate-800 mb-3">⛔ גישה מוגבלת</h1>
          <p className="text-slate-600">דף זה זמין למנהלים בלבד</p>
        </div>
      </div>
    );
  }

  React.useEffect(() => {
    if (schools.length > 0 && !selectedSchool) {
      setSelectedSchool(schools[0]);
    }
  }, [schools, selectedSchool]);

  const stats = useMemo(() => {
    if (!progressRecords.length) return { total: 0, needsIntervention: 0, excellent: 0, monitoring: 0 };

    const latest = new Map();
    progressRecords.forEach(record => {
      if (!latest.has(record.registrationId) || new Date(record.reportDate) > new Date(latest.get(record.registrationId).reportDate)) {
        latest.set(record.registrationId, record);
      }
    });

    const records = Array.from(latest.values());
    return {
      total: records.length,
      needsIntervention: records.filter(r => r.supportLevel === 'intervention' || r.supportLevel === 'intensive').length,
      excellent: records.filter(r => r.academicPerformance?.average >= 90).length,
      monitoring: records.filter(r => r.supportLevel === 'monitor').length
    };
  }, [progressRecords]);

  const getLatestProgress = (registrationId) => {
    const records = progressRecords.filter(r => r.registrationId === registrationId);
    return records.length > 0 ? records[0] : null;
  };

  const filteredStudents = useMemo(() => {
    return registrations.map(reg => {
      const progress = getLatestProgress(reg.id);
      return { registration: reg, progress };
    }).filter(item => {
      if (!filterConcern) return true;
      return item.progress?.concerns?.includes(filterConcern);
    });
  }, [registrations, progressRecords, filterConcern]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-2xl p-8 mb-8 shadow-xl">
          <h1 className="text-4xl font-black mb-2">📊 עקוב אחרי התקדמות תלמידות</h1>
          <p className="text-blue-100">ניתור ביצוע אקדמי, נוכחות והתנהגות</p>
        </header>

        {/* School Selector */}
        {schools.length > 1 && (
          <div className="mb-6 flex gap-2 flex-wrap">
            {schools.map(school => (
              <button
                key={school.id}
                onClick={() => setSelectedSchool(school)}
                className={`px-4 py-2 rounded-lg font-bold transition ${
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-md border-t-4 border-blue-900">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-bold">סה"כ תלמידות</p>
                <p className="text-3xl font-black text-blue-900">{stats.total}</p>
              </div>
              <Users className="w-10 h-10 text-blue-200" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border-t-4 border-green-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-bold">ביצוע מצוין</p>
                <p className="text-3xl font-black text-green-600">{stats.excellent}</p>
              </div>
              <TrendingUp className="w-10 h-10 text-green-200" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border-t-4 border-amber-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-bold">בפיקוח</p>
                <p className="text-3xl font-black text-amber-600">{stats.monitoring}</p>
              </div>
              <Calendar className="w-10 h-10 text-amber-200" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border-t-4 border-red-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-bold">צריכות התערבות</p>
                <p className="text-3xl font-black text-red-600">{stats.needsIntervention}</p>
              </div>
              <AlertCircle className="w-10 h-10 text-red-200" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-2 flex-wrap">
          <button
            onClick={() => setFilterConcern(null)}
            className={`px-4 py-2 rounded-lg font-bold transition ${
              filterConcern === null
                ? 'bg-blue-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            כל התלמידות
          </button>
          {['academic', 'attendance', 'behavior', 'social', 'emotional'].map(concern => (
            <button
              key={concern}
              onClick={() => setFilterConcern(concern)}
              className={`px-4 py-2 rounded-lg font-bold transition ${
                filterConcern === concern
                  ? 'bg-red-600 text-white'
                  : 'bg-white text-slate-700 border border-slate-200'
              }`}
            >
              {concern === 'academic' && '📚 אקדמי'}
              {concern === 'attendance' && '📅 נוכחות'}
              {concern === 'behavior' && '🚨 התנהגות'}
              {concern === 'social' && '👥 חברתי'}
              {concern === 'emotional' && '💭 רגשי'}
            </button>
          ))}
        </div>

        {/* Add Progress Record */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="mb-6 bg-blue-900 text-white px-6 py-3 rounded-lg font-bold hover:bg-black transition flex items-center gap-2"
        >
          <Zap className="w-5 h-5" />
          הוסף/עדכן דוח התקדמות
        </button>

        {showForm && (
          <StudentProgressForm
            school={selectedSchool}
            registrations={registrations}
            onClose={() => setShowForm(false)}
          />
        )}

        {/* Students List */}
        <div className="space-y-4">
          {filteredStudents.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border-2 border-dashed border-slate-300">
              <p className="text-slate-500 text-lg">אין תלמידות עם סוגיות בקטגוריה זו</p>
            </div>
          ) : (
            filteredStudents.map(({ registration, progress }) => (
              <div
                key={registration.id}
                className="bg-white rounded-2xl shadow-md hover:shadow-lg transition overflow-hidden border-l-4"
                style={{
                  borderColor: progress?.supportLevel === 'intensive' ? '#dc2626' :
                              progress?.supportLevel === 'intervention' ? '#f97316' :
                              progress?.supportLevel === 'monitor' ? '#f59e0b' : '#10b981'
                }}
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-800">{registration.studentName}</h3>
                      <p className="text-sm text-slate-500">{registration.studentId}</p>
                    </div>
                    {progress && (
                      <span className={`px-4 py-2 rounded-lg font-bold text-sm ${
                        progress.supportLevel === 'intensive' ? 'bg-red-100 text-red-800' :
                        progress.supportLevel === 'intervention' ? 'bg-orange-100 text-orange-800' :
                        progress.supportLevel === 'monitor' ? 'bg-amber-100 text-amber-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {progress.supportLevel === 'intensive' && '🔴 התערבות אינטנסיבית'}
                        {progress.supportLevel === 'intervention' && '🟠 התערבות'}
                        {progress.supportLevel === 'monitor' && '🟡 פיקוח'}
                        {progress.supportLevel === 'none' && '🟢 תקין'}
                      </span>
                    )}
                  </div>

                  {progress ? (
                    <>
                      {/* Academic & Attendance Summary */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="bg-blue-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-600 font-bold">ממוצע ציונים</p>
                          <p className="text-2xl font-black text-blue-900">{progress.academicPerformance?.average || '-'}%</p>
                        </div>
                        <div className="bg-purple-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-600 font-bold">נוכחות</p>
                          <p className="text-2xl font-black text-purple-900">{progress.attendance?.attendancePercentage || '-'}%</p>
                        </div>
                        <div className="bg-pink-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-600 font-bold">דוח מתאריך</p>
                          <p className="text-sm font-bold text-pink-900">{new Date(progress.reportDate).toLocaleDateString('he-IL')}</p>
                        </div>
                        <div className="bg-indigo-50 p-3 rounded-lg">
                          <p className="text-xs text-slate-600 font-bold">סוגיות</p>
                          <p className="text-sm font-bold text-indigo-900">{progress.concerns?.length || 0}</p>
                        </div>
                      </div>

                      {/* Issues & Notes */}
                      {progress.concerns && progress.concerns.length > 0 && (
                        <div className="mb-4 p-4 bg-red-50 rounded-lg border border-red-200">
                          <p className="font-bold text-red-900 mb-2">🚨 סוגיות חשש:</p>
                          <div className="flex flex-wrap gap-2">
                            {progress.concerns.map(concern => (
                              <span key={concern} className="bg-red-200 text-red-900 px-3 py-1 rounded-full text-xs font-bold">
                                {concern}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {progress.supportNotes && (
                        <div className="mb-4 p-4 bg-slate-50 rounded-lg">
                          <p className="font-bold text-slate-800 mb-2">📝 הערות:</p>
                          <p className="text-slate-700 text-sm">{progress.supportNotes}</p>
                        </div>
                      )}

                      <button
                        onClick={() => {
                          setSelectedStudent(progress);
                          setShowForm(true);
                        }}
                        className="text-blue-900 font-bold hover:underline text-sm"
                      >
                        ערוך דוח →
                      </button>
                    </>
                  ) : (
                    <p className="text-slate-500 text-sm">אין דוח התקדמות עדכני</p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}