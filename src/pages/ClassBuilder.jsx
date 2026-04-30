import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Zap, Download } from 'lucide-react';
import { toast } from 'sonner';

export default function ClassBuilder() {
  const [builtClasses, setBuiltClasses] = useState([]);
  const [balanceStrategy, setBalanceStrategy] = useState('balanced');
  const queryClient = useQueryClient();

  // Verify admin
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  // Get first school (default school)
  const { data: schools = [] } = useQuery({
    queryKey: ['schools'],
    queryFn: () => base44.entities.School.list()
  });

  const selectedSchool = schools[0] || null;

  // Fetch class assignments for selected school
  const { data: classAssignments = [] } = useQuery({
    queryKey: ['classAssignments', selectedSchool?.id],
    queryFn: () => {
      if (!selectedSchool?.id) return [];
      return base44.entities.ClassAssignment.filter(
        { schoolId: selectedSchool.id, isClassified: false }
      );
    },
    enabled: !!selectedSchool?.id
  });

  // Fetch registrations for context
  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', selectedSchool?.id],
    queryFn: () => {
      if (!selectedSchool?.id) return [];
      return base44.entities.Registration.filter(
        { schoolId: selectedSchool.id, decision: 'התקבלה' }
      );
    },
    enabled: !!selectedSchool?.id
  });

  // Build classes algorithm
  const buildClasses = (strategy) => {
    if (registrations.length === 0) {
      toast.error('אין תלמידות שהתקבלו');
      return;
    }

    const classes = {};
    const assignedStudents = new Set();
    let classNumber = 1;

    // Calculate composite score from interview data
    const getStudentScore = (reg) => {
      const interviewScores = reg?.interviewScores;
      if (interviewScores) {
        const vals = [
          interviewScores.motivation || 0,
          interviewScores.spiritualConnection || 0,
          interviewScores.socialSkills || 0,
          interviewScores.familySupport || 0,
          interviewScores.academicPotential || 0
        ];
        return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length * 10);
      }
      return reg?.totalScore || 0;
    };

    // Calculate variance of a numeric array
    const variance = (arr) => {
      if (arr.length === 0) return 0;
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      return arr.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / arr.length;
    };

    // Balance score: lower = more balanced
    const getClassBalance = (memberIds) => {
      if (memberIds.length === 0) return 0;
      const scores = memberIds.map(id => getStudentScore(registrations.find(r => r.id === id)));
      return Math.sqrt(variance(scores));
    };

    if (strategy === 'friends') {
      // אסטרטגיית חברות: קודם ממקמים קבוצות חברות יחד
      const sortedAssignments = [...classAssignments].sort(
        (a, b) => (b.selectedFriends?.length || 0) - (a.selectedFriends?.length || 0)
      );

      for (const assignment of sortedAssignments) {
        if (assignedStudents.has(assignment.registrationId)) continue;

        // חפש כיתה שכבר יש בה חברה
        let classId = null;
        for (const [cid, members] of Object.entries(classes)) {
          const hasFriend = (assignment.selectedFriends || []).some(friend =>
            classAssignments.find(ca => ca.studentName === friend && members.includes(ca.registrationId))
          );
          if (hasFriend) { classId = cid; break; }
        }

        if (!classId) {
          classId = `כיתה ${classNumber++}`;
          classes[classId] = [];
        }

        classes[classId].push(assignment.registrationId);
        assignedStudents.add(assignment.registrationId);

        // הוסף גם חברות שעדיין לא שובצו
        for (const friendName of (assignment.selectedFriends || [])) {
          const friendAssignment = classAssignments.find(ca => ca.studentName === friendName);
          if (friendAssignment && !assignedStudents.has(friendAssignment.registrationId)) {
            classes[classId].push(friendAssignment.registrationId);
            assignedStudents.add(friendAssignment.registrationId);
          }
        }
      }
    }

    // שיבוץ שאר התלמידות לפי איזון ציונים
    for (const reg of registrations) {
      if (assignedStudents.has(reg.id)) continue;

      let bestClass = null;
      let bestBalance = Infinity;

      for (const [classId, members] of Object.entries(classes)) {
        const balance = getClassBalance([...members, reg.id]);
        if (balance < bestBalance) {
          bestBalance = balance;
          bestClass = classId;
        }
      }

      if (!bestClass) {
        bestClass = `כיתה ${classNumber++}`;
        classes[bestClass] = [];
      }

      classes[bestClass].push(reg.id);
      assignedStudents.add(reg.id);
    }

    // המרה לפורמט תצוגה
    const displayClasses = Object.entries(classes).map(([className, memberIds]) => {
      const members = memberIds.map(id => {
        const reg = registrations.find(r => r.id === id);
        const assignment = classAssignments.find(ca => ca.registrationId === id);
        const scores = reg?.interviewScores || {};
        return {
          id,
          name: reg?.studentName || 'לא ידוע',
          score: getStudentScore(reg),
          motivation: scores.motivation || 0,
          spiritualConnection: scores.spiritualConnection || 0,
          socialSkills: scores.socialSkills || 0,
          familySupport: scores.familySupport || 0,
          academicPotential: scores.academicPotential || 0,
          recommendation: reg?.interviewRecommendation || '',
          friends: assignment?.selectedFriends || []
        };
      });

      const avgScore = members.length > 0
        ? Math.round(members.reduce((sum, m) => sum + m.score, 0) / members.length)
        : 0;
      const avgSpiritual = members.length > 0
        ? Math.round(members.reduce((sum, m) => sum + m.spiritualConnection, 0) / members.length * 10)
        : 0;

      return { name: className, members, avgScore, avgSpiritual, count: members.length };
    });

    setBuiltClasses(displayClasses);
    toast.success(`נבנו ${displayClasses.length} כיתות`);
  };

  // Save classes
  const saveMutation = useMutation({
    mutationFn: async () => {
      const updates = [];

      for (const builtClass of builtClasses) {
        for (const member of builtClass.members) {
          // עדכון ClassAssignment
          const assignment = classAssignments.find(ca => ca.registrationId === member.id);
          if (assignment) {
            updates.push(
              base44.entities.ClassAssignment.update(assignment.id, {
                assignedClass: builtClass.name,
                className: builtClass.name,
                isClassified: true
              })
            );
          }
          // עדכון Registration עם שם הכיתה
          updates.push(
            base44.entities.Registration.update(member.id, {
              assignedClass: builtClass.name,
              classAssignmentStatus: 'assigned'
            })
          );
        }
      }

      return Promise.all(updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['classAssignments'] });
      toast.success('כיתות נשמרו בהצלחה');
      setBuiltClasses([]);
    },
    onError: (error) => {
      toast.error('שגיאה: ' + error.message);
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8 text-blue-900" />
            <h1 className="text-3xl font-black text-blue-900">בנאי כיתות מאוזנות</h1>
          </div>
          <p className="text-slate-500 text-sm">מערכת מיטוב לקליטת תלמידות מיטבית</p>
        </header>

        <div className="space-y-6">
            {selectedSchool && (
              <div className="space-y-6">
                {/* Build Options */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h3 className="font-bold text-slate-700 mb-4">הגדרות בנייה</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-bold text-slate-600 block mb-2">
                        אסטרטגיית איזון
                      </label>
                      <select
                        value={balanceStrategy}
                        onChange={(e) => setBalanceStrategy(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg py-2 px-3"
                      >
                        <option value="balanced">מאוזן - ממוצע ציונים בכל כיתה</option>
                        <option value="friends">חברות - שמור על בחירות חברות</option>
                      </select>
                    </div>
                    <button
                      onClick={() => buildClasses(balanceStrategy)}
                      className="w-full bg-blue-900 hover:bg-black text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition"
                    >
                      <Zap className="w-5 h-5" />
                      בנה כיתות
                    </button>
                  </div>
                </div>

                {/* Built Classes */}
                {builtClasses.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-700 text-lg">
                        {builtClasses.length} כיתות בנויות
                      </h3>
                      <button
                        onClick={() => saveMutation.mutate()}
                        disabled={saveMutation.isPending}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 disabled:opacity-50"
                      >
                        <Download className="w-4 h-4" />
                        שמור כיתות
                      </button>
                    </div>

                    {builtClasses.map((builtClass, idx) => (
                      <div key={idx} className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                           <h4 className="font-bold text-lg text-blue-900">
                             {builtClass.name}
                           </h4>
                           <div className="flex gap-4">
                             <div className="text-center">
                               <p className="text-xs text-slate-500">תלמידות</p>
                               <p className="text-2xl font-black text-slate-700">{builtClass.count}</p>
                             </div>
                             <div className="text-center">
                               <p className="text-xs text-slate-500">ממוצע ציון</p>
                               <p className="text-2xl font-black text-blue-900">{builtClass.avgScore}</p>
                             </div>
                             <div className="text-center">
                               <p className="text-xs text-slate-500">ממוצע רוחניות</p>
                               <p className="text-2xl font-black text-purple-900">{builtClass.avgSpiritual}</p>
                             </div>
                           </div>
                         </div>

                        <div className="space-y-2">
                          {builtClass.members.map(member => (
                            <div
                              key={member.id}
                              className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
                            >
                              <div>
                                <p className="font-bold text-slate-700">{member.name}</p>
                                {member.recommendation && (
                                  <p className="text-xs text-slate-400">{member.recommendation}</p>
                                )}
                                {member.friends.length > 0 && (
                                  <p className="text-xs text-slate-500">חברות: {member.friends.join(', ')}</p>
                                )}
                              </div>
                              <div className="text-left">
                                <span className="text-sm font-black text-blue-900">{member.score}</span>
                                {member.spiritualConnection > 0 && (
                                  <p className="text-xs text-purple-600">רוחניות: {member.spiritualConnection}/10</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Stats */}
                <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6">
                  <p className="text-slate-700 font-bold">
                    {classAssignments.length} תלמידות בחרו חברות וממתינות הקצאה לכיתה
                  </p>
                </div>
                </div>
                )}
                </div>
                </div>
                </div>
                );
                }