import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, GripVertical, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import FieldModal from '@/components/formBuilder/FieldModal.jsx';
import FieldItem from '@/components/formBuilder/FieldItem.jsx';

export default function FormBuilder() {
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const queryClient = useQueryClient();

  // Verify admin
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  // Fetch schools
  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  // Fetch form fields for selected school
  const { data: formFields = [] } = useQuery({
    queryKey: ['formFields', selectedSchool?.id],
    queryFn: () => {
      if (!selectedSchool?.id) return [];
      return base44.entities.FormField.filter(
        { schoolId: selectedSchool.id },
        'order'
      );
    },
    enabled: !!selectedSchool?.id
  });

  // Save field mutation
  const saveFieldMutation = useMutation({
    mutationFn: async (data) => {
      if (editingField) {
        return await base44.entities.FormField.update(editingField.id, data);
      } else {
        return await base44.entities.FormField.create({
          ...data,
          schoolId: selectedSchool.id,
          order: formFields.length
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formFields', selectedSchool?.id] });
      toast.success('שדה נשמר בהצלחה');
      setIsFieldModalOpen(false);
      setEditingField(null);
    },
    onError: (error) => {
      toast.error('שגיאה: ' + (error.message || 'שגיאה לא ידועה'));
    }
  });

  // Delete field mutation
  const deleteFieldMutation = useMutation({
    mutationFn: async (fieldId) => {
      return await base44.entities.FormField.delete(fieldId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formFields', selectedSchool?.id] });
      toast.success('שדה נמחק בהצלחה');
    },
    onError: (error) => {
      toast.error('שגיאה: ' + (error.message || 'שגיאה לא ידועה'));
    }
  });

  // Toggle field visibility
  const toggleFieldMutation = useMutation({
    mutationFn: async ({ fieldId, isActive }) => {
      return await base44.entities.FormField.update(fieldId, { isActive: !isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['formFields', selectedSchool?.id] });
      toast.success('עודכן בהצלחה');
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
          <h1 className="text-3xl font-black text-blue-900">בנאי טפסים מותאמים</h1>
          <p className="text-slate-500 text-sm mt-1">הגדר שדות טופס אישיים לכל בית ספר</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Schools List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-bold text-slate-700 mb-4">בתי ספר</h2>
              <div className="space-y-2">
                {schools.length === 0 ? (
                  <p className="text-slate-400 text-sm">אין בתי ספר</p>
                ) : (
                  schools.map(school => (
                    <button
                      key={school.id}
                      onClick={() => setSelectedSchool(school)}
                      className={`w-full text-right p-3 rounded-lg transition border-2 ${
                        selectedSchool?.id === school.id
                          ? 'border-blue-900 bg-blue-50'
                          : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                      <p className="font-bold text-sm text-slate-800">{school.name}</p>
                      <p className="text-xs text-slate-500 mt-1">{formFields.length} שדות</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Fields Editor */}
          <div className="lg:col-span-2">
            {!selectedSchool ? (
              <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                <p className="text-slate-400 text-lg font-bold">בחר בית ספר כדי להתחיל</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm p-6 space-y-6">
                {/* Add Field Button */}
                <button
                  onClick={() => {
                    setEditingField(null);
                    setIsFieldModalOpen(true);
                  }}
                  className="w-full bg-blue-900 hover:bg-black text-white px-6 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition"
                >
                  <Plus className="w-5 h-5" />
                  שדה חדש
                </button>

                {/* Fields List */}
                {formFields.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <p>אין שדות עדיין</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formFields.map(field => (
                      <div
                        key={field.id}
                        className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition"
                      >
                        <GripVertical className="w-4 h-4 text-slate-400" />
                        <div className="flex-1">
                          <p className="font-bold text-slate-800">{field.label}</p>
                          <p className="text-xs text-slate-500">
                            {field.fieldType}
                            {field.isRequired && ' • חובה'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              toggleFieldMutation.mutate({
                                fieldId: field.id,
                                isActive: field.isActive
                              })
                            }
                            className="p-2 text-slate-400 hover:text-slate-600 transition"
                          >
                            {field.isActive ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setEditingField(field);
                              setIsFieldModalOpen(true);
                            }}
                            className="p-2 bg-blue-50 text-blue-900 rounded hover:bg-blue-100"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('מחיקה לא חוזרת')) {
                                deleteFieldMutation.mutate(field.id);
                              }
                            }}
                            className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Field Modal */}
        {isFieldModalOpen && (
          <FieldModal
            field={editingField}
            onSubmit={(data) => saveFieldMutation.mutate(data)}
            isLoading={saveFieldMutation.isPending}
            onClose={() => {
              setIsFieldModalOpen(false);
              setEditingField(null);
            }}
          />
        )}
      </div>
    </div>
  );
}