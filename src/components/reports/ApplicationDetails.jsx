import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, School, BookOpen, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ApplicationDetails({ student }) {
  const decisionColors = {
    'התקבלה': 'bg-green-100 text-green-800',
    'על תנאי': 'bg-amber-100 text-amber-800',
    'נדחתה': 'bg-red-100 text-red-800',
    'בטיפול': 'bg-slate-100 text-slate-800'
  };

  const getStatusIcon = (decision) => {
    if (decision === 'התקבלה') return <CheckCircle2 className="w-5 h-5 text-green-600" />;
    if (decision === 'נדחתה') return <AlertCircle className="w-5 h-5 text-red-600" />;
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
        <CardContent className="p-8">
          <div className="space-y-4">
            {/* Name and Score */}
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-4xl font-black text-blue-900">{student.studentName}</h2>
                <p className="text-sm text-slate-600 mt-2">
                  הוגשה: {new Date(student.created_date).toLocaleDateString('he-IL')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-5xl font-black text-blue-900">{student.totalScore}</p>
                <p className="text-xs text-slate-600 mt-1">סה"כ ציוני התאמה</p>
              </div>
            </div>

            {/* Decision Badge */}
            {student.decision && (
              <div className="flex items-center gap-3">
                {getStatusIcon(student.decision)}
                <Badge className={`text-lg px-6 py-2 ${decisionColors[student.decision]}`}>
                  {student.decision}
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="w-5 h-5" />
            פרטי התקשרות
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {student.studentEmail && (
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-2">דוא"ל</p>
              <a
                href={`mailto:${student.studentEmail}`}
                className="text-blue-900 font-bold hover:underline"
              >
                {student.studentEmail}
              </a>
            </div>
          )}
          {student.prevSchool && (
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase mb-2">מוסד קודם</p>
              <p className="text-slate-700 font-bold">{student.prevSchool}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Academic Grades */}
      {student.grades && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              הישגים לימודיים
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(student.grades).map(([subject, grade]) => (
                <div key={subject} className="text-center p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <p className="text-xs text-slate-500 font-bold mb-2">
                    {subject === 'chassidut' && 'חסידות'}
                    {subject === 'english' && 'אנגלית'}
                    {subject === 'math' && 'מתמטיקה'}
                    {subject === 'expression' && 'הבעה'}
                  </p>
                  <p className="text-3xl font-black text-blue-900">{grade}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Academic Notes */}
      {student.academicNotes && (
        <Card>
          <CardHeader>
            <CardTitle>הערות פדגוגיות</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-700 whitespace-pre-wrap">{student.academicNotes}</p>
          </CardContent>
        </Card>
      )}

      {/* Suitability Assessment */}
      {student.suitability && (
        <Card>
          <CardHeader>
            <CardTitle>הערכת התאמה</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(student.suitability).map(([key, value]) => {
                const labels = {
                  spiritual: 'רוח',
                  behavior: 'התנהגות',
                  bylaws: 'תקנון',
                  social: 'חברתיות',
                  academicFunc: 'תפקוד אקדמי',
                  background: 'רקע',
                  extra: 'נקודות נוספות',
                  test: 'מבחן כניסה'
                };
                return (
                  <div key={key} className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-xs text-slate-600 font-bold mb-2">{labels[key]}</p>
                    <p className="text-2xl font-black text-blue-900">{value}</p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bonuses */}
      {student.bonuses && (
        <Card>
          <CardHeader>
            <CardTitle>בונוסים</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              {student.bonuses.chabad && (
                <Badge className="bg-green-100 text-green-800 text-base px-4 py-2">
                  חב"ד (+10)
                </Badge>
              )}
              {student.bonuses.city && (
                <Badge className="bg-green-100 text-green-800 text-base px-4 py-2">
                  בעיר (+5)
                </Badge>
              )}
              {!student.bonuses.chabad && !student.bonuses.city && (
                <p className="text-slate-400">אין בונוסים</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Qualitative Summary */}
      {student.qualitative && (
        <Card>
          <CardHeader>
            <CardTitle>סיכום איכותני</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {student.qualitative.impression && (
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">התרשמות כללית</p>
                <p className="text-slate-700">{student.qualitative.impression}</p>
              </div>
            )}
            {student.qualitative.qualities && (
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">תכונות בולטות</p>
                <p className="text-slate-700">{student.qualitative.qualities}</p>
              </div>
            )}
            {student.qualitative.keyQuote && (
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase mb-2">ציטוט משמעותי</p>
                <p className="italic text-slate-700">"{student.qualitative.keyQuote}"</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Submitted Files */}
      {student.certificateFiles && student.certificateFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>מסמכים מצורפים</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {student.certificateFiles.map((fileUrl, idx) => (
                <a
                  key={idx}
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition"
                >
                  <span className="text-sm font-bold text-blue-900">קובץ {idx + 1}</span>
                  <span className="text-xs text-slate-500">→</span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}