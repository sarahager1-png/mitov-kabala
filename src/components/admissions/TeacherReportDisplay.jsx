import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, MessageCircle } from 'lucide-react';

export default function TeacherReportDisplay({ report }) {
  if (!report) return null;

  const getRecommendationColor = (recommendation) => {
    switch (recommendation) {
      case 'מומלץ בחום':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'מומלץ':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'מומלץ עם הסתייגות':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'לא מומלץ':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
      <CardHeader className="bg-blue-900 text-white rounded-t-lg">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              דוח מחנכת מבית הספר הקודם
            </CardTitle>
            <p className="text-sm text-blue-100 mt-2">
              {report.teacherName} • {report.previousSchool}
            </p>
          </div>
          <Badge className={`border-2 ${getRecommendationColor(report.recommendation)}`}>
            {report.recommendation}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6 pt-6">
        {/* Academic Performance */}
        {report.academicPerformance && (
          <div className="bg-white rounded-lg p-4 border border-blue-100">
            <h4 className="font-bold text-slate-800 mb-2">📚 ביצועים אקדמיים</h4>
            <p className="text-slate-700 text-sm leading-relaxed">{report.academicPerformance}</p>
          </div>
        )}

        {/* Behavior */}
        {report.behavior && (
          <div className="bg-white rounded-lg p-4 border border-blue-100">
            <h4 className="font-bold text-slate-800 mb-2">👥 התנהגות בכיתה</h4>
            <p className="text-slate-700 text-sm leading-relaxed">{report.behavior}</p>
          </div>
        )}

        {/* Social Skills */}
        {report.socialSkills && (
          <div className="bg-white rounded-lg p-4 border border-blue-100">
            <h4 className="font-bold text-slate-800 mb-2">🤝 כישורים חברתיים</h4>
            <p className="text-slate-700 text-sm leading-relaxed">{report.socialSkills}</p>
          </div>
        )}

        {/* Strengths */}
        {report.strengths && report.strengths.length > 0 && (
          <div className="bg-white rounded-lg p-4 border border-green-100">
            <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              נקודות חוזק
            </h4>
            <div className="flex flex-wrap gap-2">
              {report.strengths.map((strength, idx) => (
                <Badge key={idx} className="bg-green-100 text-green-800 border border-green-300">
                  {strength}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Areas for Growth */}
        {report.areasForGrowth && report.areasForGrowth.length > 0 && (
          <div className="bg-white rounded-lg p-4 border border-amber-100">
            <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              תחומים להתפתחות
            </h4>
            <div className="flex flex-wrap gap-2">
              {report.areasForGrowth.map((area, idx) => (
                <Badge key={idx} className="bg-amber-100 text-amber-800 border border-amber-300">
                  {area}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Special Needs */}
        {report.specialNeeds && (
          <div className="bg-white rounded-lg p-4 border border-red-100">
            <h4 className="font-bold text-slate-800 mb-2">⚕️ צרכים מיוחדים</h4>
            <p className="text-slate-700 text-sm leading-relaxed">{report.specialNeeds}</p>
          </div>
        )}

        {/* Overall Impression */}
        {report.overallImpression && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border-2 border-blue-200">
            <h4 className="font-bold text-slate-800 mb-2">💭 רושם כללי</h4>
            <p className="text-slate-700 text-sm leading-relaxed italic">{report.overallImpression}</p>
          </div>
        )}

        {/* Submitted Date */}
        <div className="text-xs text-slate-500 text-center pt-2 border-t">
          הדוח הוגש ב-{new Date(report.submittedDate).toLocaleDateString('he-IL')}
        </div>
      </CardContent>
    </Card>
  );
}