import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Heart, Users, Check, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ClassAssignmentsDashboard() {
  const [selectedSchool, setSelectedSchool] = useState(null);

  const { data: userSchools = [] } = useQuery({
    queryKey: ['userSchools'],
    queryFn: () => base44.entities.School.list()
  });

  React.useEffect(() => {
    if (userSchools.length > 0 && !selectedSchool) {
      setSelectedSchool(userSchools[0]);
    }
  }, [userSchools, selectedSchool]);

  const { data: assignments = [] } = useQuery({
    queryKey: ['classAssignments', selectedSchool?.id],
    queryFn: async () => {
      if (!selectedSchool?.id) return [];
      return await base44.entities.ClassAssignment.filter({
        schoolId: selectedSchool.id
      });
    },
    enabled: !!selectedSchool?.id
  });

  const assignedCount = assignments.filter(a => a.isClassified).length;
  const pendingCount = assignments.filter(a => !a.isClassified).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-pink-600 to-purple-600 rounded-2xl shadow-lg p-8 mb-8 text-white">
          <div className="flex items-center gap-3 mb-4">
            <Heart className="w-8 h-8 fill-white" />
            <h1 className="text-3xl font-bold">בחירות חברות</h1>
          </div>
          <p className="text-pink-100">ניהול בחירות החברות של התלמידות</p>
        </div>

        {/* School Selector */}
        {userSchools.length > 1 && (
          <div className="mb-8 flex gap-4">
            {userSchools.map(school => (
              <button
                key={school.id}
                onClick={() => setSelectedSchool(school)}
                className={`px-6 py-3 rounded-xl font-bold transition ${
                  selectedSchool?.id === school.id
                    ? 'bg-pink-600 text-white shadow-lg'
                    : 'bg-white text-slate-700 border-2 border-slate-200 hover:border-pink-300'
                }`}
              >
                {school.name}
              </button>
            ))}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="border-2 border-pink-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-600 flex items-center gap-2">
                <Users className="w-4 h-4 text-pink-600" />
                סה"כ בחירות
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-800">{assignments.length}</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-green-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-600 flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                מחוזקות לכיתה
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-800">{assignedCount}</p>
            </CardContent>
          </Card>

          <Card className="border-2 border-amber-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm text-slate-600 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                בהמתנה
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-800">{pendingCount}</p>
            </CardContent>
          </Card>
        </div>

        {/* Assignments List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">רשימת בחירות</h2>
          
          {assignments.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-slate-500 font-bold">אין בחירות עדיין</p>
              </CardContent>
            </Card>
          ) : (
            assignments.map(assignment => (
              <Card key={assignment.id} className="border-2 hover:shadow-lg transition">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-slate-800">
                          {assignment.studentName}
                        </h3>
                        {assignment.isClassified ? (
                          <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-bold">
                            ✓ מחוזקת
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-xs font-bold">
                            בהמתנה
                          </span>
                        )}
                      </div>
                      
                      <p className="text-sm text-slate-600 mb-3">
                        {assignment.studentEmail}
                      </p>

                      <div className="bg-pink-50 rounded-lg p-4">
                        <p className="text-xs font-bold text-slate-600 mb-2">חברות שנבחרו:</p>
                        <div className="flex flex-wrap gap-2">
                          {assignment.selectedFriends && assignment.selectedFriends.map((friend, idx) => (
                            <span
                              key={idx}
                              className="bg-pink-200 text-pink-900 px-3 py-1 rounded-full text-sm font-bold"
                            >
                              {friend}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      {assignment.assignedClass && (
                        <div className="bg-blue-50 rounded-lg p-3 min-w-[120px] text-center">
                          <p className="text-xs text-slate-600 mb-1">כיתה מחוזקת</p>
                          <p className="font-bold text-blue-900">
                            {assignment.assignedClass}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}