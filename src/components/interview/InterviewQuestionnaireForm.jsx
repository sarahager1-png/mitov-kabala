import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Save, CheckCircle, FileText, Plus, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import TeacherReportDisplay from '@/components/admissions/TeacherReportDisplay';

export default function InterviewQuestionnaireForm({ 
  registration, 
  onSave, 
  existingQuestionnaire
}) {
  const [formData, setFormData] = useState(existingQuestionnaire?.responses || {
    firstImpression: '',
    motivation: 5,
    spiritualConnection: 5,
    socialSkills: 5,
    familySupport: 5,
    academicPotential: 5,
    behaviorConcerns: '',
    specialNeeds: '',
    strengths: '',
    weaknesses: '',
    parentalExpectations: '',
    studentGoals: '',
    additionalNotes: ''
  });

  const [recommendation, setRecommendation] = useState(
    existingQuestionnaire?.recommendation || ''
  );

  const [selectedFriends, setSelectedFriends] = useState([]);
  const [friendInput, setFriendInput] = useState('');

  // Fetch other students for friend selection
  const { data: otherStudents = [] } = useQuery({
    queryKey: ['otherStudents', registration?.schoolId],
    queryFn: async () => {
      if (!registration?.schoolId) return [];
      const all = await base44.entities.Registration.filter({
        schoolId: registration.schoolId
      });
      return all.filter(s => s.id !== registration?.id);
    },
    enabled: !!registration?.schoolId
  });

  // Fetch teacher report for this registration
  const { data: teacherReport } = useQuery({
    queryKey: ['teacherReport', registration?.id],
    queryFn: async () => {
      if (!registration?.id) return null;
      try {
        const reports = await base44.entities.TeacherReport.filter(
          { registrationId: registration.id }
        );
        return reports.length > 0 ? reports[0] : null;
      } catch (error) {
        return null;
      }
    },
    enabled: !!registration?.id
  });

  const calculateOverallScore = () => {
    const scores = [
      formData.motivation,
      formData.spiritualConnection,
      formData.socialSkills,
      formData.familySupport,
      formData.academicPotential
    ];
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    return Math.round((average / 10) * 100);
  };

  const handleSubmit = async () => {
    if (!recommendation) {
      toast.error('נא לבחור המלצה');
      return;
    }

    const questionnaireData = {
      schoolId: registration.schoolId,
      registrationId: registration.id,
      studentName: registration.studentName,
      interviewDate: registration.interviewDate || new Date().toISOString(),
      responses: formData,
      recommendation,
      overallScore: calculateOverallScore(),
      completedAt: new Date().toISOString()
    };

    // Save classmate selection if any
    if (selectedFriends.length > 0) {
      try {
        await base44.entities.ClassAssignment.create({
          schoolId: registration.schoolId,
          registrationId: registration.id,
          studentName: registration.studentName,
          studentEmail: registration.studentEmail,
          selectedFriends: selectedFriends,
          isClassified: false
        });
      } catch (error) {
        console.error('Error saving classmate selection:', error);
      }
    }

    onSave(questionnaireData);
  };

  const addFriend = (friendName) => {
    if (!friendName.trim()) {
      toast.error('הזיני שם חברה');
      return;
    }
    if (selectedFriends.length >= 3) {
      toast.error('ניתן לבחור עד 3 חברות בלבד');
      return;
    }
    if (selectedFriends.includes(friendName)) {
      toast.error('חברה זו כבר נבחרה');
      return;
    }
    setSelectedFriends([...selectedFriends, friendName]);
    setFriendInput('');
  };

  const removeFriend = (friendName) => {
    setSelectedFriends(selectedFriends.filter(f => f !== friendName));
  };

  const SliderQuestion = ({ label, value, onChange, name }) => (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-sm font-bold text-slate-700">{label}</label>
        <span className="text-lg font-black text-blue-900">{value}/10</span>
      </div>
      <input
        type="range"
        min="1"
        max="10"
        value={value}
        onChange={(e) => onChange(name, parseInt(e.target.value))}
        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-900"
      />
    </div>
  );

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 space-y-6 overflow-visible min-h-full">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-2xl font-bold text-blue-900 mb-2">שאלון ראיון</h2>
        <p className="text-slate-600 font-bold">{registration.studentName}</p>
      </div>

      {/* Teacher Report Display */}
      {teacherReport && (
        <div>
          <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-900" />
            דוח מחנכת - בית הספר הקודם
          </h3>
          <TeacherReportDisplay report={teacherReport} />
        </div>
      )}

      {/* Impression */}
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-2">
          רושם ראשוני
        </label>
        <Textarea
          value={formData.firstImpression}
          onChange={(e) => setFormData({ ...formData, firstImpression: e.target.value })}
          placeholder="תארי את הרושם הראשוני מהמועמדת..."
          className="h-24"
        />
      </div>

      {/* Rating Questions */}
      <div className="bg-blue-50 rounded-xl p-5 space-y-5">
        <h3 className="font-bold text-blue-900 mb-3">הערכת מדדים (1-10)</h3>
        
        <SliderQuestion
          label="מוטיבציה ללימודים"
          value={formData.motivation}
          onChange={(name, val) => setFormData({ ...formData, [name]: val })}
          name="motivation"
        />

        <SliderQuestion
          label="קשר לרוחניות וחסידות"
          value={formData.spiritualConnection}
          onChange={(name, val) => setFormData({ ...formData, [name]: val })}
          name="spiritualConnection"
        />

        <SliderQuestion
          label="כישורים חברתיים"
          value={formData.socialSkills}
          onChange={(name, val) => setFormData({ ...formData, [name]: val })}
          name="socialSkills"
        />

        <SliderQuestion
          label="תמיכה משפחתית"
          value={formData.familySupport}
          onChange={(name, val) => setFormData({ ...formData, [name]: val })}
          name="familySupport"
        />

        <SliderQuestion
          label="פוטנציאל לימודי"
          value={formData.academicPotential}
          onChange={(name, val) => setFormData({ ...formData, [name]: val })}
          name="academicPotential"
        />
      </div>

      {/* Open Questions */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            נקודות חוזק
          </label>
          <Textarea
            value={formData.strengths}
            onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
            placeholder="מה מייחד את המועמדת? מה נקודות החוזק שלה?"
            className="h-20"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            נקודות לשיפור
          </label>
          <Textarea
            value={formData.weaknesses}
            onChange={(e) => setFormData({ ...formData, weaknesses: e.target.value })}
            placeholder="מה צריך לשפר? על מה לשים דגש?"
            className="h-20"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            חששות התנהגותיים
          </label>
          <Textarea
            value={formData.behaviorConcerns}
            onChange={(e) => setFormData({ ...formData, behaviorConcerns: e.target.value })}
            placeholder="האם יש חששות התנהגותיים?"
            className="h-20"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            צרכים מיוחדים
          </label>
          <Textarea
            value={formData.specialNeeds}
            onChange={(e) => setFormData({ ...formData, specialNeeds: e.target.value })}
            placeholder="האם יש צרכים מיוחדים? תמיכה לימודית?"
            className="h-20"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            ציפיות הורים
          </label>
          <Textarea
            value={formData.parentalExpectations}
            onChange={(e) => setFormData({ ...formData, parentalExpectations: e.target.value })}
            placeholder="מה ציפיות ההורים מבית הספר?"
            className="h-20"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            מטרות התלמידה
          </label>
          <Textarea
            value={formData.studentGoals}
            onChange={(e) => setFormData({ ...formData, studentGoals: e.target.value })}
            placeholder="מה המטרות והשאיפות של התלמידה?"
            className="h-20"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            הערות נוספות
          </label>
          <Textarea
            value={formData.additionalNotes}
            onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
            placeholder="הערות חשובות נוספות..."
            className="h-24"
          />
        </div>
      </div>

      {/* Friend Selection */}
      <div className="bg-pink-50 rounded-xl p-6 space-y-4 w-full visible overflow-visible">
        <h3 className="text-lg font-bold text-slate-800">👯 בחירת חברות לחברותא (עד 3)</h3>
        
        {/* Manual Input Section */}
        <div className="bg-gradient-to-br from-pink-100 to-pink-50 rounded-xl p-5 border-3 border-pink-400 shadow-lg space-y-4">
          <p className="text-base font-bold text-pink-900">✏️ הקלדה ידנית של שמות חברות:</p>
          
          {/* Single friend input */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={friendInput}
                onChange={(e) => setFriendInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addFriend(friendInput)}
                placeholder="הקלידי שם חברה..."
                className="flex-1 border-2 border-pink-400 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-pink-600 text-base font-medium bg-white"
              />
              <button
                onClick={() => addFriend(friendInput)}
                type="button"
                className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition transform hover:scale-105 shadow-lg whitespace-nowrap"
              >
                <Plus className="w-5 h-5" />
                הוסף
              </button>
            </div>
          </div>
        </div>

        {/* System Selection */}
        {otherStudents.length > 0 && (
          <div className="bg-white rounded-lg p-4 border-2 border-pink-200">
            <p className="text-sm font-bold text-slate-700 mb-3">בחירה מהמערכת:</p>
            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto">
              {otherStudents.map(student => (
                <button
                  key={student.id}
                  onClick={() => {
                    if (selectedFriends.includes(student.studentName)) {
                      removeFriend(student.studentName);
                    } else if (selectedFriends.length < 3) {
                      setSelectedFriends([...selectedFriends, student.studentName]);
                    }
                  }}
                  className={`p-3 rounded-lg border-2 text-sm font-bold transition ${
                    selectedFriends.includes(student.studentName)
                      ? 'bg-pink-500 text-white border-pink-600'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-pink-400'
                  }`}
                  disabled={selectedFriends.length >= 3 && !selectedFriends.includes(student.studentName)}
                >
                  {student.studentName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected Summary */}
        {selectedFriends.length > 0 && (
          <div className="bg-gradient-to-r from-pink-100 to-purple-100 rounded-lg p-4 border-2 border-pink-300">
            <p className="text-sm font-bold text-slate-800 mb-2">בחרות: {selectedFriends.length}/3</p>
            <div className="space-y-2">
              {selectedFriends.map((friend, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-lg px-3 py-2 flex items-center justify-between"
                >
                  <span className="font-bold text-slate-800">{idx + 1}. {friend}</span>
                  <button
                    onClick={() => removeFriend(friend)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommendation */}
      <div className="bg-amber-50 rounded-xl p-5">
        <label className="block text-sm font-bold text-slate-700 mb-3">
          המלצה סופית
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'מומלצת בחום', color: 'bg-green-600 hover:bg-green-700' },
            { value: 'מומלצת', color: 'bg-blue-600 hover:bg-blue-700' },
            { value: 'מומלצת על תנאי', color: 'bg-amber-600 hover:bg-amber-700' },
            { value: 'לא מומלצת', color: 'bg-red-600 hover:bg-red-700' }
          ].map((rec) => (
            <button
              key={rec.value}
              onClick={() => setRecommendation(rec.value)}
              className={`py-3 rounded-lg font-bold text-white transition ${
                recommendation === rec.value
                  ? `${rec.color} ring-4 ring-offset-2 ring-slate-900`
                  : 'bg-slate-400 hover:bg-slate-500'
              }`}
            >
              {rec.value}
            </button>
          ))}
        </div>
      </div>

      {/* Score Preview */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-xl p-5 text-white text-center">
        <p className="text-sm font-bold mb-2">ציון כללי מחושב</p>
        <p className="text-5xl font-black">{calculateOverallScore()}</p>
      </div>

      {/* Save Button */}
      <Button
        onClick={handleSubmit}
        className="w-full bg-blue-900 hover:bg-black text-white py-6 text-lg font-bold"
      >
        <Save className="w-5 h-5 ml-2" />
        שמור שאלון
      </Button>
    </div>
  );
}