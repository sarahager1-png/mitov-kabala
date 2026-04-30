import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Clock, Plus, Trash2, Users, Mail, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function InterviewManagement() {
  const [newSlotDate, setNewSlotDate] = useState('');
  const [newSlotTime, setNewSlotTime] = useState('');
  const queryClient = useQueryClient();

  // Get current user
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  const isAdmin = currentUser?.role === 'admin';

  // Fetch schools
  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list(),
    enabled: isAdmin
  });

  const [selectedSchool, setSelectedSchool] = useState(null);

  React.useEffect(() => {
    if (schools.length > 0 && !selectedSchool) {
      setSelectedSchool(schools[0]);
    }
  }, [schools, selectedSchool]);

  // Fetch interview slots
  const { data: slots = [] } = useQuery({
    queryKey: ['interviewSlots', selectedSchool?.id],
    queryFn: () => {
      if (!selectedSchool?.id) return [];
      return base44.entities.InterviewSlot.filter(
        { schoolId: selectedSchool.id },
        'interviewDate'
      );
    },
    enabled: !!selectedSchool?.id
  });

  // Fetch pending registrations (submitted but no interview yet)
  const { data: pendingRegistrations = [] } = useQuery({
    queryKey: ['pendingRegistrations', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      const all = await base44.entities.Registration.filter(
        { schoolId: selectedSchool.id },
        '-created_date'
      );
      return all.filter(r => r.applicationStage === 'submitted');
    },
    enabled: !!selectedSchool?.id
  });

  // Fetch scheduled interviews
  const { data: scheduledInterviews = [] } = useQuery({
    queryKey: ['scheduledInterviews', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      const all = await base44.entities.Registration.filter(
        { schoolId: selectedSchool.id },
        'interviewDate'
      );
      return all.filter(r => r.applicationStage === 'interview_scheduled' || r.applicationStage === 'interviewed');
    },
    enabled: !!selectedSchool?.id
  });

  // Create slot mutation
  const createSlotMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.InterviewSlot.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviewSlots'] });
      toast.success('מועד ראיון נוסף בהצלחה');
      setNewSlotDate('');
      setNewSlotTime('');
    },
    onError: () => {
      toast.error('שגיאה בהוספת מועד');
    }
  });

  // Delete slot mutation
  const deleteSlotMutation = useMutation({
    mutationFn: async (slotId) => {
      return await base44.entities.InterviewSlot.delete(slotId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviewSlots'] });
      toast.success('מועד נמחק');
    }
  });

  // Book interview mutation
  const bookInterviewMutation = useMutation({
    mutationFn: async ({ slotId, registration }) => {
      // Update slot
      await base44.entities.InterviewSlot.update(slotId, {
        isBooked: true,
        registrationId: registration.id,
        studentName: registration.studentName
      });

      // Update registration
      const slot = slots.find(s => s.id === slotId);
      await base44.entities.Registration.update(registration.id, {
        applicationStage: 'interview_scheduled',
        interviewDate: slot.interviewDate
      });

      // Send email
      await base44.functions.invoke('sendInterviewScheduleEmail', {
        studentName: registration.studentName,
        studentEmail: registration.studentEmail,
        parentName: registration.parentName,
        interviewDate: slot.interviewDate,
        schoolName: selectedSchool.name
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interviewSlots'] });
      queryClient.invalidateQueries({ queryKey: ['pendingRegistrations'] });
      toast.success('ראיון נקבע ומייל נשלח להורים');
    },
    onError: () => {
      toast.error('שגיאה בקביעת ראיון');
    }
  });

  const handleAddSlot = () => {
    if (!newSlotDate || !newSlotTime) {
      toast.error('נא למלא תאריך ושעה');
      return;
    }

    const dateTime = new Date(`${newSlotDate}T${newSlotTime}`);
    
    createSlotMutation.mutate({
      schoolId: selectedSchool.id,
      interviewDate: dateTime.toISOString(),
      isBooked: false
    });
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <p className="text-slate-600 font-bold">גישה מוגבלת למנהלים בלבד</p>
        </div>
      </div>
    );
  }

  // Group slots by date
  const groupedSlots = slots.reduce((acc, slot) => {
    const date = format(new Date(slot.interviewDate), 'dd/MM/yyyy');
    if (!acc[date]) acc[date] = [];
    acc[date].push(slot);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-50 p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
         {/* Header */}
         <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl shadow-sm p-6 mb-6 border-t-4 border-purple-600">
           <h1 className="text-3xl font-bold text-blue-900 mb-2 tracking-tight">ניהול ראיונות</h1>
          <p className="text-slate-600">קביעת מועדי ראיונות ושיבוץ מועמדות</p>
        </div>

        {/* School Selector */}
        {schools.length > 1 && (
          <div className="mb-6 flex gap-2 flex-wrap">
            {schools.map(school => (
              <button
                key={school.id}
                onClick={() => setSelectedSchool(school)}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  selectedSchool?.id === school.id
                    ? 'bg-blue-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                {school.name}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left: Add Slots */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                הוספת מועד חדש
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    תאריך
                  </label>
                  <input
                    type="date"
                    value={newSlotDate}
                    onChange={(e) => setNewSlotDate(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">
                    שעה
                  </label>
                  <input
                    type="time"
                    value={newSlotTime}
                    onChange={(e) => setNewSlotTime(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-900"
                  />
                </div>
                <button
                  onClick={handleAddSlot}
                  disabled={createSlotMutation.isPending}
                  className="w-full bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-black transition disabled:opacity-50"
                >
                  הוסף מועד
                </button>
              </div>

              {/* Statistics */}
              <div className="mt-6 pt-6 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-600 mb-3">סטטיסטיקות</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">סה"כ מועדים:</span>
                    <span className="font-bold">{slots.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">מועדים פנויים:</span>
                    <span className="font-bold text-green-600">{slots.filter(s => !s.isBooked).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">מועדים תפוסים:</span>
                    <span className="font-bold text-blue-900">{slots.filter(s => s.isBooked).length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">ממתינים לשיבוץ:</span>
                    <span className="font-bold text-amber-600">{pendingRegistrations.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">ראיונות מתוזמנים:</span>
                    <span className="font-bold text-blue-600">{scheduledInterviews.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scheduled Interviews */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                ראיונות מתוזמנים ({scheduledInterviews.length})
              </h2>
              {scheduledInterviews.length === 0 ? (
                <p className="text-center text-slate-400 py-8">אין ראיונות מתוזמנים</p>
              ) : (
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {scheduledInterviews.map(reg => (
                    <div
                      key={reg.id}
                      className="border border-slate-200 rounded-lg p-4 hover:border-blue-900 transition"
                    >
                      <div className="font-bold text-slate-800 mb-2">{reg.studentName}</div>
                      {reg.interviewDate && (
                        <div className="text-xs text-blue-900 font-bold mb-2 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {format(new Date(reg.interviewDate), 'dd/MM/yyyy HH:mm')}
                        </div>
                      )}
                      <div className={`text-xs px-2 py-1 rounded-full inline-block mb-3 ${
                        reg.applicationStage === 'interviewed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {reg.applicationStage === 'interviewed' ? 'בוצע' : 'מתוזמן'}
                      </div>
                      <Link
                        to={`${createPageUrl('InterviewSession')}?id=${reg.id}`}
                        className="block w-full bg-blue-900 text-white py-2 rounded-lg font-bold text-center hover:bg-black transition flex items-center justify-center gap-2"
                      >
                        <FileText className="w-4 h-4" />
                        {reg.applicationStage === 'interviewed' ? 'צפה בשאלון' : 'התחל ראיון'}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Middle: Available Slots */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                מועדים זמינים
              </h2>
              {slots.length === 0 ? (
                <p className="text-center text-slate-400 py-8">אין מועדים עדיין</p>
              ) : (
                <div className="space-y-4">
                  {Object.keys(groupedSlots).sort().map(date => (
                    <div key={date} className="border border-slate-200 rounded-lg p-4">
                      <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {date}
                      </h3>
                      <div className="space-y-2">
                        {groupedSlots[date].map(slot => (
                          <div
                            key={slot.id}
                            className={`flex items-center justify-between p-3 rounded-lg ${
                              slot.isBooked
                                ? 'bg-blue-50 border border-blue-200'
                                : 'bg-green-50 border border-green-200'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span className="font-bold">
                                {format(new Date(slot.interviewDate), 'HH:mm')}
                              </span>
                              {slot.isBooked && (
                                <span className="text-xs text-blue-900">
                                  - {slot.studentName}
                                </span>
                              )}
                            </div>
                            {!slot.isBooked && (
                              <button
                                onClick={() => deleteSlotMutation.mutate(slot.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Pending Registrations */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                ממתינות לשיבוץ ({pendingRegistrations.length})
              </h2>
              {pendingRegistrations.length === 0 ? (
                <p className="text-center text-slate-400 py-8">אין מועמדות ממתינות</p>
              ) : (
                <div className="space-y-3">
                  {pendingRegistrations.map(reg => (
                    <div
                      key={reg.id}
                      className="border border-slate-200 rounded-lg p-4 hover:border-blue-900 transition"
                    >
                      {/* Student Photo */}
                      {reg.studentPhoto && (
                        <div className="mb-3">
                          <img 
                            src={reg.studentPhoto} 
                            alt={reg.studentName}
                            className="w-full h-32 object-cover rounded-lg border border-slate-200"
                          />
                        </div>
                      )}
                      <div className="font-bold text-slate-800 mb-2">{reg.studentName}</div>
                      {reg.studentId && (
                        <div className="text-xs text-slate-500 mb-1">
                          ת.ז: {reg.studentId}
                        </div>
                      )}
                      <div className="text-xs text-slate-500 mb-3">
                        {reg.studentEmail}
                      </div>
                      <div className="text-xs text-slate-400 mb-3">
                        נשלח: {format(new Date(reg.created_date), 'dd/MM/yyyy')}
                      </div>
                      
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            bookInterviewMutation.mutate({
                              slotId: e.target.value,
                              registration: reg
                            });
                          }
                        }}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
                        disabled={bookInterviewMutation.isPending}
                      >
                        <option value="">בחרי מועד ראיון...</option>
                        {slots
                          .filter(s => !s.isBooked)
                          .map(slot => (
                            <option key={slot.id} value={slot.id}>
                              {format(new Date(slot.interviewDate), 'dd/MM/yyyy HH:mm')}
                            </option>
                          ))}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}