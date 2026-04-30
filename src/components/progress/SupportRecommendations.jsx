import React from 'react';
import { AlertCircle, CheckCircle, TrendingDown, Lightbulb } from 'lucide-react';

export default function SupportRecommendations({ progress }) {
  if (!progress) return null;

  const getRecommendations = () => {
    const recommendations = [];
    
    // Academic concerns
    if (progress.academicPerformance?.average < 70) {
      recommendations.push({
        type: 'academic',
        severity: 'high',
        title: 'ביצוע אקדמי נמוך',
        description: `הממוצע הנוכחי הוא ${progress.academicPerformance.average}%`,
        actions: ['שיעורים פרטיים', 'קבוצה קטנה', 'מעקב שבועי']
      });
    }

    // Attendance concerns
    if (progress.attendance?.attendancePercentage < 85) {
      recommendations.push({
        type: 'attendance',
        severity: 'high',
        title: 'בעיות נוכחות',
        description: `אחוז הנוכחות הוא ${progress.attendance.attendancePercentage}%`,
        actions: ['שיחה עם הורים', 'מעקב יומי', 'בדיקת גורמי חשש']
      });
    }

    // Behavioral concerns
    if (progress.disciplineIssues?.length > 2) {
      recommendations.push({
        type: 'behavior',
        severity: 'high',
        title: 'בעיות התנהגות חוזרות',
        description: `${progress.disciplineIssues.length} אירועים בדוח האחרון`,
        actions: ['פגישת הורים', 'הסכם התנהגות', 'מעקב יומי']
      });
    }

    return recommendations;
  };

  const recommendations = getRecommendations();

  if (recommendations.length === 0) {
    return (
      <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 flex items-center gap-3">
        <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
        <p className="text-green-800 font-bold">אין סוגיות משמעותיות בדוח הנוכחי</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {recommendations.map((rec, idx) => (
        <div
          key={idx}
          className={`border-2 rounded-lg p-4 ${
            rec.severity === 'high'
              ? 'bg-red-50 border-red-200'
              : 'bg-amber-50 border-amber-200'
          }`}
        >
          <div className="flex items-start gap-3">
            {rec.severity === 'high' ? (
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
            ) : (
              <Lightbulb className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
            )}
            <div className="flex-grow">
              <h4 className={`font-bold mb-1 ${
                rec.severity === 'high' ? 'text-red-900' : 'text-amber-900'
              }`}>
                {rec.title}
              </h4>
              <p className="text-sm text-slate-700 mb-3">{rec.description}</p>
              <div className="flex flex-wrap gap-2">
                {rec.actions.map((action, i) => (
                  <span
                    key={i}
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      rec.severity === 'high'
                        ? 'bg-red-200 text-red-800'
                        : 'bg-amber-200 text-amber-800'
                    }`}
                  >
                    {action}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}