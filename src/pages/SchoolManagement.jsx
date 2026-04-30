import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Users, Mail, Phone, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import SchoolForm from '@/components/schools/SchoolForm.jsx';
import SchoolCard from '@/components/schools/SchoolCard.jsx';
import AssignUsersModal from '@/components/schools/AssignUsersModal.jsx';

export default function SchoolManagement() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSchool, setEditingSchool] = useState(null);
  const [selectedSchoolForUsers, setSelectedSchoolForUsers] = useState(null);
  const queryClient = useQueryClient();

  // Verify user is admin
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  // Fetch schools
  const { data: schools = [], isLoading } = useQuery({
   queryKey: ['schools'],
   queryFn: () => base44.entities.School.list('-created_date')
  });

  // Fetch registrations for current schools only
  const { data: registrations = [] } = useQuery({
   queryKey: ['registrations', currentUser?.schoolIds],
   queryFn: () => {
     if (!currentUser?.schoolIds || currentUser.schoolIds.length === 0) return [];
     return Promise.all(
       currentUser.schoolIds.map(schoolId =>
         base44.entities.Registration.filter(
           { schoolId },
           '-created_date'
         )
       )
     ).then(results => results.flat());
   },
   enabled: !!currentUser?.schoolIds?.length
  });

  // Create/Update mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingSchool) {
        return await base44.entities.School.update(editingSchool.id, data);
      } else {
        return await base44.entities.School.create(data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      toast.success(editingSchool ? 'בית ספר עודכן בהצלחה' : 'בית ספר נוצר בהצלחה');
      setIsFormOpen(false);
      setEditingSchool(null);
    },
    onError: (error) => {
      toast.error('שגיאה: ' + (error.message || 'שגיאה לא ידועה'));
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (schoolId) => {
      return await base44.entities.School.delete(schoolId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schools'] });
      toast.success('בית ספר נמחק בהצלחה');
    },
    onError: (error) => {
      toast.error('שגיאה בהחזקה: ' + (error.message || 'שגיאה לא ידועה'));
    }
  });

  if (currentUser?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#fcfaf7] p-6" dir="rtl">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
            <p className="text-red-700 font-bold">רק מנהלי מערכת יכולים לגשת לדף זה</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfaf7] p-4 md:p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-blue-900">ניהול בתי ספר</h1>
              <p className="text-slate-500 text-sm mt-1">הוסף, ערוך והקצה משתמשים לבתי ספר</p>
            </div>
            <button
              onClick={() => {
                setEditingSchool(null);
                setIsFormOpen(true);
              }}
              className="bg-blue-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg transition"
            >
              <Plus className="w-5 h-5" />
              בית ספר חדש
            </button>
          </div>
        </header>

        {/* Form Modal */}
        {isFormOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-blue-900">
                  {editingSchool ? 'עדכן בית ספר' : 'בית ספר חדש'}
                </h2>
                <button
                  onClick={() => {
                    setIsFormOpen(false);
                    setEditingSchool(null);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              </div>
              <div className="p-6">
                <SchoolForm
                  school={editingSchool}
                  onSubmit={(data) => saveMutation.mutate(data)}
                  isLoading={saveMutation.isPending}
                  onCancel={() => {
                    setIsFormOpen(false);
                    setEditingSchool(null);
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Assign Users Modal */}
        {selectedSchoolForUsers && (
          <AssignUsersModal
            school={selectedSchoolForUsers}
            onClose={() => setSelectedSchoolForUsers(null)}
          />
        )}

        {/* Schools Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-slate-500">טוען נתונים...</p>
          </div>
        ) : schools.length === 0 ? (
          <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300 p-12 text-center">
            <p className="text-slate-500 text-lg font-bold mb-4">אין בתי ספר עדיין</p>
            <p className="text-slate-400 text-sm mb-6">הוסף את בית הספר הראשון שלך כדי להתחיל</p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="bg-blue-900 text-white px-6 py-2 rounded-xl font-bold inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              הוסף בית ספר
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {schools.map(school => (
              <SchoolCard
                key={school.id}
                school={school}
                onEdit={() => {
                  setEditingSchool(school);
                  setIsFormOpen(true);
                }}
                onDelete={() => {
                  if (confirm('האם בטוח/ה? פעולה זו לא תעביר משתמשים אחרים')) {
                    deleteMutation.mutate(school.id);
                  }
                }}
                onAssignUsers={() => setSelectedSchoolForUsers(school)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}