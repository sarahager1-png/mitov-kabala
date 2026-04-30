import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, Heart, Sparkles, Music, Book, Palette, Star, Users } from 'lucide-react';
import { toast } from 'sonner';

const INTEREST_OPTIONS = [
  { value: 'music', label: '🎵 מוזיקה', icon: Music },
  { value: 'art', label: '🎨 אומנות', icon: Palette },
  { value: 'reading', label: '📚 קריאה', icon: Book },
  { value: 'dance', label: '💃 ריקוד', icon: Star },
  { value: 'sports', label: '⚽ ספורט', icon: Users },
  { value: 'crafts', label: '✂️ יצירה', icon: Sparkles },
  { value: 'science', label: '🔬 מדע', icon: Star },
  { value: 'cooking', label: '👩‍🍳 בישול', icon: Heart }
];

export default function SelectClassmates() {
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [schoolId, setSchoolId] = useState('');
  const [registrationId, setRegistrationId] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [myDescription, setMyDescription] = useState('');
  const [myInterests, setMyInterests] = useState([]);
  const [step, setStep] = useState(1); // 1: profile, 2: select friends
  const queryClient = useQueryClient();

  // Parse URL params
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setSchoolId(params.get('schoolId') || '');
    setRegistrationId(params.get('registrationId') || '');
    setStudentName(params.get('studentName') || '');
    setStudentEmail(params.get('studentEmail') || '');
  }, []);

  // Fetch current registration to check if profile was filled
  const { data: currentRegistration, isLoading: isLoadingRegistration } = useQuery({
    queryKey: ['currentRegistration', registrationId],
    queryFn: async () => {
      if (!registrationId) return null;
      try {
        const reg = await base44.entities.Registration.filter({ id: registrationId });
        return reg && reg.length > 0 ? reg[0] : null;
      } catch (error) {
        console.error('Error fetching registration:', error);
        return null;
      }
    },
    enabled: !!registrationId
  });

  // Load existing profile data
  useEffect(() => {
    if (currentRegistration) {
      if (currentRegistration.studentDescription) {
        setMyDescription(currentRegistration.studentDescription);
      }
      if (currentRegistration.studentInterests) {
        setMyInterests(currentRegistration.studentInterests);
      }
      // If profile already filled, go to step 2
      if (currentRegistration.studentDescription || currentRegistration.studentInterests?.length > 0) {
        setStep(2);
      }
    }
  }, [currentRegistration]);

  // Fetch other accepted students
  const { data: otherStudents = [] } = useQuery({
    queryKey: ['acceptedStudents', schoolId],
    queryFn: () => {
      if (!schoolId || !registrationId) return [];
      return base44.entities.Registration.filter(
        { schoolId, decision: 'התקבלה' },
        'studentName'
      );
    },
    enabled: !!schoolId && !!registrationId && step === 2
  });

  // Filter to show only other students who filled their profile
  const availableStudents = otherStudents.filter(s => 
    s.id !== registrationId && (s.studentDescription || s.studentInterests?.length > 0)
  );

  // Save profile mutation
  const saveProfileMutation = useMutation({
    mutationFn: async () => {
      if (!myDescription && myInterests.length === 0) {
        throw new Error('נא למלא תיאור או לבחור לפחות תחום עניין אחד');
      }

      await base44.entities.Registration.update(registrationId, {
        studentDescription: myDescription,
        studentInterests: myInterests
      });
    },
    onSuccess: () => {
      toast.success('הפרופיל נשמר בהצלחה!');
      setStep(2);
    },
    onError: (error) => {
      toast.error(error.message || 'שגיאה בשמירת הפרופיל');
    }
  });

  // Submit selection
  const submitMutation = useMutation({
    mutationFn: async () => {
      if (selectedFriends.length !== 3) {
        throw new Error('חובה לבחור בדיוק 3 חברות');
      }

      const assignment = await base44.entities.ClassAssignment.create({
        schoolId,
        registrationId,
        studentName,
        studentEmail,
        selectedFriends,
        isClassified: false
      });

      // Send confirmation email
      try {
        await base44.functions.invoke('sendSelectionConfirmation', {
          studentEmail,
          studentName,
          selectedFriends
        });
      } catch (error) {
        console.error('Error sending confirmation:', error);
      }

      return assignment;
    },
    onSuccess: () => {
      toast.success('הבחירה נשמרה בהצלחה!');
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    },
    onError: (error) => {
      toast.error(error.message || 'שגיאה בשמירת הבחירה');
    }
  });

  const toggleFriend = (friendName) => {
    setSelectedFriends(prev => {
      if (prev.includes(friendName)) {
        return prev.filter(f => f !== friendName);
      } else if (prev.length < 3) {
        return [...prev, friendName];
      }
      return prev;
    });
  };

  const toggleInterest = (interest) => {
    setMyInterests(prev => {
      if (prev.includes(interest)) {
        return prev.filter(i => i !== interest);
      } else {
        return [...prev, interest];
      }
    });
  };

  // Loading state
  if (!schoolId || !registrationId || !studentName) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 font-bold">טוען...</p>
        </div>
      </div>
    );
  }

  if (isLoadingRegistration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-4 border-pink-200 border-t-pink-500 rounded-full mx-auto mb-4"></div>
          <p className="text-slate-600 font-bold">טוען את הפרופיל...</p>
        </div>
      </div>
    );
  }

  // Step 1: Profile Creation
  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8" dir="rtl">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 text-center border-t-4 border-pink-500">
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
            </div>
            <h1 className="text-4xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-3">
              ספרי לנו עלייך! 🌟
            </h1>
            <p className="text-slate-600 text-lg">
              שלום {studentName}! בואי נכיר אותך קצת לפני בחירת החברות
            </p>
          </div>

          {/* Profile Form */}
          <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
            <div className="space-y-6">
              {/* Description */}
              <div>
                <label className="block text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-500" />
                  ספרי לנו קצת עלייך
                </label>
                <textarea
                  value={myDescription}
                  onChange={(e) => setMyDescription(e.target.value)}
                  placeholder="למשל: אני אוהבת לצייר, לקרוא ספרים ולבלות עם החברות שלי. אני מאוד אוהבת ללמוד מתמטיקה ותורה..."
                  className="w-full border-2 border-slate-200 rounded-2xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent resize-none h-32 font-medium"
                />
              </div>

              {/* Interests */}
              <div>
                <label className="block text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-purple-500" />
                  מה את אוהבת? (בחרי כמה שאת רוצה)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {INTEREST_OPTIONS.map(interest => (
                    <button
                      key={interest.value}
                      onClick={() => toggleInterest(interest.value)}
                      className={`p-4 rounded-xl border-2 transition transform hover:scale-105 ${
                        myInterests.includes(interest.value)
                          ? 'border-pink-500 bg-gradient-to-br from-pink-50 to-purple-50 shadow-md'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-1">{interest.label.split(' ')[0]}</div>
                        <div className="text-sm font-bold text-slate-700">
                          {interest.label.split(' ').slice(1).join(' ')}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Continue Button */}
          <button
            onClick={() => saveProfileMutation.mutate()}
            disabled={saveProfileMutation.isPending || (!myDescription && myInterests.length === 0)}
            className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 text-white font-bold py-5 rounded-2xl shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-[1.02] text-lg"
          >
            {saveProfileMutation.isPending ? 'שומר...' : 'המשך לבחירת חברות 💕'}
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Friend Selection
  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 md:p-8" dir="rtl">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8 text-center border-t-4 border-pink-500">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-purple-500 rounded-full flex items-center justify-center">
              <Heart className="w-10 h-10 text-white fill-white" />
            </div>
          </div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent mb-3">
            בחירת חברות לכיתה 💕
          </h1>
          <p className="text-slate-600 text-lg">
            {studentName}, בחרי בדיוק 3 חברות שתרצי שיהיו איתך בכיתה
          </p>
        </div>

        {/* My Profile Summary */}
        <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-2xl p-6 mb-8 border-2 border-pink-300">
          <h3 className="font-bold text-pink-900 mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            הפרופיל שלך:
          </h3>
          {myDescription && (
            <p className="text-slate-700 mb-2 italic">"{myDescription}"</p>
          )}
          {myInterests.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {myInterests.map(interest => {
                const option = INTEREST_OPTIONS.find(o => o.value === interest);
                return (
                  <span key={interest} className="bg-white px-3 py-1 rounded-full text-sm font-bold text-pink-900 shadow-sm">
                    {option?.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Students Grid */}
        <div className="space-y-4 mb-8">
          {availableStudents.length === 0 ? (
            <div className="bg-white rounded-2xl shadow p-8 text-center">
              <p className="text-slate-500">אין תלמידות אחרות זמינות כרגע</p>
            </div>
          ) : (
            availableStudents.map(student => {
              const hasCommonInterests = student.studentInterests?.some(i => myInterests.includes(i));
              return (
                <button
                  key={student.id}
                  onClick={() => toggleFriend(student.studentName)}
                  className={`w-full p-6 rounded-2xl border-2 transition transform hover:scale-[1.01] ${
                    selectedFriends.includes(student.studentName)
                      ? 'border-pink-500 bg-gradient-to-br from-pink-50 to-purple-50 shadow-xl'
                      : 'border-slate-200 bg-white hover:border-slate-300 shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="text-right flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-black text-xl text-slate-800">
                          {student.studentName}
                        </p>
                        {hasCommonInterests && (
                          <span className="bg-gradient-to-r from-pink-400 to-purple-400 text-white text-xs px-2 py-1 rounded-full font-bold">
                            ⭐ עניינים משותפים
                          </span>
                        )}
                      </div>
                      
                      {student.studentDescription && (
                        <p className="text-sm text-slate-600 mb-3 italic">
                          "{student.studentDescription.substring(0, 100)}{student.studentDescription.length > 100 ? '...' : ''}"
                        </p>
                      )}
                      
                      {student.studentInterests && student.studentInterests.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {student.studentInterests.map(interest => {
                            const option = INTEREST_OPTIONS.find(o => o.value === interest);
                            const isCommon = myInterests.includes(interest);
                            return (
                              <span 
                                key={interest} 
                                className={`text-xs px-3 py-1 rounded-full font-bold ${
                                  isCommon 
                                    ? 'bg-gradient-to-r from-pink-400 to-purple-400 text-white' 
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {option?.label}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    
                    <div
                      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition flex-shrink-0 mr-4 ${
                        selectedFriends.includes(student.studentName)
                          ? 'border-pink-500 bg-gradient-to-br from-pink-500 to-purple-500 shadow-lg'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {selectedFriends.includes(student.studentName) && (
                        <Check className="w-6 h-6 text-white" strokeWidth={3} />
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Selection Summary */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <p className="text-lg font-bold text-slate-800">
              החברות שבחרת ({selectedFriends.length}/3)
            </p>
            <div className="flex gap-1">
              {[1, 2, 3].map(i => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full ${
                    i <= selectedFriends.length
                      ? 'bg-gradient-to-r from-pink-500 to-purple-500'
                      : 'bg-slate-200'
                  }`}
                />
              ))}
            </div>
          </div>
          
          {selectedFriends.length > 0 && (
            <div className="space-y-2">
              {selectedFriends.map((friend, index) => (
                <div
                  key={friend}
                  className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border border-pink-200"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <span className="font-bold text-slate-800">{friend}</span>
                  </div>
                  <button
                    onClick={() => toggleFriend(friend)}
                    className="text-pink-600 hover:text-pink-700 w-8 h-8 flex items-center justify-center rounded-full hover:bg-pink-100 transition"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Button */}
        <button
          onClick={() => submitMutation.mutate()}
          disabled={submitMutation.isPending || selectedFriends.length !== 3}
          className="w-full bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 text-white font-bold py-5 rounded-2xl shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition transform hover:scale-[1.02] flex items-center justify-center gap-3 text-lg"
        >
          <Heart className="w-6 h-6 fill-white" />
          {submitMutation.isPending ? 'שומר בחירה...' : `שמור בחירה (${selectedFriends.length}/3) 💕`}
        </button>
      </div>
    </div>
  );
}