import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Plus } from 'lucide-react';

export default function TeacherReportForm({ registration, schoolId, onClose }) {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    teacherName: '',
    previousSchool: '',
    academicPerformance: '',
    behavior: '',
    socialSkills: '',
    strengths: [],
    areasForGrowth: [],
    specialNeeds: '',
    overallImpression: '',
    recommendation: 'מומלץ'
  });
  
  const [newStrength, setNewStrength] = useState('');
  const [newArea, setNewArea] = useState('');

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.TeacherReport.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacherReports'] });
      toast.success('דוח מחנכת נשמר בהצלחה');
      onClose();
    },
    onError: (error) => toast.error('שגיאה בשמירה: ' + error.message)
  });

  const handleAddStrength = () => {
    if (newStrength.trim()) {
      setFormData(prev => ({
        ...prev,
        strengths: [...prev.strengths, newStrength]
      }));
      setNewStrength('');
    }
  };

  const handleAddArea = () => {
    if (newArea.trim()) {
      setFormData(prev => ({
        ...prev,
        areasForGrowth: [...prev.areasForGrowth, newArea]
      }));
      setNewArea('');
    }
  };

  const handleSubmit = () => {
    if (!formData.teacherName.trim()) {
      toast.error('אנא הזיני שם מחנכת');
      return;
    }
    if (!formData.previousSchool.trim()) {
      toast.error('אנא הזיני שם בית הספר הקודם');
      return;
    }

    const dataToSave = {
      schoolId,
      registrationId: registration.id,
      studentName: registration.studentName,
      studentEmail: registration.studentEmail,
      ...formData,
      submittedDate: new Date().toISOString()
    };

    createMutation.mutate(dataToSave);
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <CardHeader className="bg-blue-50 border-b border-slate-200 flex flex-row items-center justify-between sticky top-0 z-10">
          <div>
            <CardTitle className="text-lg text-slate-800">דוח מחנכת</CardTitle>
            <p className="text-sm text-slate-500 mt-1">{registration.studentName}</p>
          </div>
          <button onClick={onClose} className="hover:opacity-70">
            <X className="w-5 h-5" />
          </button>
        </CardHeader>
        
        <CardContent className="space-y-6 pt-6">
          {/* Teacher Info */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-800">פרטי מחנכת</h3>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">שם המחנכת <span className="text-red-500">*</span></label>
              <Input
                value={formData.teacherName}
                onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
                placeholder="שם המחנכת"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">בית הספר הקודם <span className="text-red-500">*</span></label>
              <Input
                value={formData.previousSchool}
                onChange={(e) => setFormData({ ...formData, previousSchool: e.target.value })}
                placeholder="שם בית הספר"
              />
            </div>
          </div>

          {/* Academic & Behavior */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-800">ביצועים והתנהגות</h3>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">ביצועים אקדמיים</label>
              <Textarea
                value={formData.academicPerformance}
                onChange={(e) => setFormData({ ...formData, academicPerformance: e.target.value })}
                placeholder="תיאור הביצועים האקדמיים..."
                className="min-h-[80px]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">התנהגות בכיתה</label>
              <Textarea
                value={formData.behavior}
                onChange={(e) => setFormData({ ...formData, behavior: e.target.value })}
                placeholder="תיאור ההתנהגות..."
                className="min-h-[80px]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">כישורים חברתיים</label>
              <Textarea
                value={formData.socialSkills}
                onChange={(e) => setFormData({ ...formData, socialSkills: e.target.value })}
                placeholder="יכולות חברתיות ודינמיקה עם חברות..."
                className="min-h-[80px]"
              />
            </div>
          </div>

          {/* Strengths */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-800">נקודות חוזק</h3>
            <div className="flex gap-2">
              <Input
                value={newStrength}
                onChange={(e) => setNewStrength(e.target.value)}
                placeholder="הוסף נקודת חוזק..."
                onKeyPress={(e) => e.key === 'Enter' && handleAddStrength()}
              />
              <Button onClick={handleAddStrength} size="sm" className="bg-green-600 hover:bg-green-700">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.strengths.map((strength, idx) => (
                <div key={idx} className="bg-green-50 border border-green-200 rounded-lg px-3 py-1.5 flex items-center gap-2">
                  <span className="text-sm text-slate-800">{strength}</span>
                  <button
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      strengths: prev.strengths.filter((_, i) => i !== idx)
                    }))}
                    className="text-green-600 hover:text-green-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Areas for Growth */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-800">תחומים להתפתחות</h3>
            <div className="flex gap-2">
              <Input
                value={newArea}
                onChange={(e) => setNewArea(e.target.value)}
                placeholder="הוסף תחום להתפתחות..."
                onKeyPress={(e) => e.key === 'Enter' && handleAddArea()}
              />
              <Button onClick={handleAddArea} size="sm" className="bg-amber-600 hover:bg-amber-700">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.areasForGrowth.map((area, idx) => (
                <div key={idx} className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 flex items-center gap-2">
                  <span className="text-sm text-slate-800">{area}</span>
                  <button
                    onClick={() => setFormData(prev => ({
                      ...prev,
                      areasForGrowth: prev.areasForGrowth.filter((_, i) => i !== idx)
                    }))}
                    className="text-amber-600 hover:text-amber-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Special Needs & Overall */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">צרכים מיוחדים או תומכות</label>
              <Textarea
                value={formData.specialNeeds}
                onChange={(e) => setFormData({ ...formData, specialNeeds: e.target.value })}
                placeholder="כל צורך או תומכה מיוחדת..."
                className="min-h-[80px]"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">רושם כללי</label>
              <Textarea
                value={formData.overallImpression}
                onChange={(e) => setFormData({ ...formData, overallImpression: e.target.value })}
                placeholder="רושם כללי של התלמידה..."
                className="min-h-[100px]"
              />
            </div>
          </div>

          {/* Recommendation */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-700 mb-2">המלצה כללית</label>
            <select
              value={formData.recommendation}
              onChange={(e) => setFormData({ ...formData, recommendation: e.target.value })}
              className="w-full border-2 border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-900 focus:border-transparent outline-none"
            >
              <option value="מומלץ בחום">מומלץ בחום ✓✓</option>
              <option value="מומלץ">מומלץ ✓</option>
              <option value="מומלץ עם הסתייגות">מומלץ עם הסתייגות</option>
              <option value="לא מומלץ">לא מומלץ</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              ביטול
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={createMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {createMutation.isPending ? 'שומר...' : 'שמור דוח'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}