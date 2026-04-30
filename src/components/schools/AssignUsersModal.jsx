import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AssignUsersModal({ school, onClose }) {
  const queryClient = useQueryClient();

  // Fetch all users
  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list()
  });

  // Update user mutation
  const updateMutation = useMutation({
    mutationFn: async ({ userId, schoolId, isAssigning }) => {
      const user = users.find(u => u.id === userId);
      let schoolIds = user?.schoolIds || [];
      
      if (isAssigning) {
        if (!schoolIds.includes(schoolId)) {
          schoolIds = [...schoolIds, schoolId];
        }
      } else {
        schoolIds = schoolIds.filter(id => id !== schoolId);
      }
      
      return await base44.entities.User.update(userId, { schoolIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('עודכן בהצלחה');
    },
    onError: (error) => {
      toast.error('שגיאה: ' + (error.message || 'שגיאה לא ידועה'));
    }
  });

  const handleAssignUser = (userId) => {
    updateMutation.mutate({ userId, schoolId: school.id, isAssigning: true });
  };

  const handleUnassignUser = (userId) => {
    updateMutation.mutate({ userId, schoolId: school.id, isAssigning: false });
  };

  // Filter users
  const assignedUsers = users.filter(u => u.schoolIds?.includes(school.id));
  const unassignedUsers = users.filter(u => !u.schoolIds?.includes(school.id));

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-blue-900">הקצאת משתמשים</h2>
            <p className="text-sm text-slate-500 mt-1">{school.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Assigned Users */}
          <div>
            <h3 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
              <Check className="w-5 h-5 text-green-600" />
              משתמשים מוקצים ({assignedUsers.length})
            </h3>
            {assignedUsers.length === 0 ? (
              <p className="text-slate-400 text-sm">אין משתמשים מוקצים</p>
            ) : (
              <div className="space-y-2">
                {assignedUsers.map(user => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
                  >
                    <div>
                      <p className="font-bold text-slate-700">{user.full_name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                    <button
                      onClick={() => handleUnassignUser(user.id)}
                      disabled={updateMutation.isPending}
                      className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition disabled:opacity-50"
                    >
                      {updateMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <X className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Unassigned Users */}
          <div>
            <h3 className="font-bold text-slate-700 mb-3">משתמשים זמינים ({unassignedUsers.length})</h3>
            {unassignedUsers.length === 0 ? (
              <p className="text-slate-400 text-sm">כל המשתמשים מוקצים</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {unassignedUsers.map(user => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <div>
                      <p className="font-bold text-slate-700">{user.full_name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                    <button
                      onClick={() => handleAssignUser(user.id)}
                      disabled={updateMutation.isPending}
                      className="px-3 py-1 bg-blue-900 text-white rounded-lg font-bold text-sm hover:bg-black transition disabled:opacity-50"
                    >
                      {updateMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        'הקצה'
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-200 p-6">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-bold hover:bg-slate-200 transition"
          >
            סגור
          </button>
        </div>
      </div>
    </div>
  );
}