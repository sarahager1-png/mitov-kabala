import React from 'react';
import { FileText, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function ProgressReportGenerator({ progress, school }) {
  if (!progress) return null;

  const handleDownloadPDF = async () => {
    const element = document.getElementById(`report-${progress.id}`);
    const canvas = await html2canvas(element, { scale: 2 });
    const pdf = new jsPDF();
    const imgData = canvas.toDataURL('image/png');
    pdf.addImage(imgData, 'PNG', 10, 10, 190, 277);
    pdf.save(`דוח_התקדמות_${progress.studentName}.pdf`);
  };

  return (
    <div className="space-y-4">
      <div
        id={`report-${progress.id}`}
        className="bg-white p-8 rounded-lg border-2 border-slate-200"
      >
        {/* Header */}
        <div className="text-center mb-8 border-b-2 border-slate-300 pb-4">
          <h1 className="text-2xl font-black text-blue-900 mb-1">דוח התקדמות תלמידה</h1>
          <p className="text-slate-600">{school?.name}</p>
        </div>

        {/* Student Info */}
        <div className="grid grid-cols-2 gap-4 mb-8 p-4 bg-blue-50 rounded-lg">
          <div>
            <p className="text-xs text-slate-600 font-bold">שם התלמידה</p>
            <p className="text-lg font-bold">{progress.studentName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-600 font-bold">ת.ז.</p>
            <p className="text-lg font-bold">{progress.studentId}</p>
          </div>
          <div>
            <p className="text-xs text-slate-600 font-bold">תאריך הדוח</p>
            <p className="text-lg font-bold">{new Date(progress.reportDate).toLocaleDateString('he-IL')}</p>
          </div>
          <div>
            <p className="text-xs text-slate-600 font-bold">רמת התמיכה</p>
            <p className="text-lg font-bold">{progress.supportLevel}</p>
          </div>
        </div>

        {/* Academic Performance */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-900 mb-4 border-b-2 border-blue-200 pb-2">📚 ביצוע אקדמי</h2>
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(progress.academicPerformance || {}).map(([subject, score]) => {
              if (subject === 'average') return null;
              const labels = {
                chassidut: 'חסידות',
                hebrew: 'עברית',
                english: 'אנגלית',
                math: 'מתמטיקה',
                science: 'מדעים'
              };
              return (
                <div key={subject} className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-slate-600 font-bold">{labels[subject]}</p>
                  <p className="text-2xl font-black text-blue-900">{score}%</p>
                </div>
              );
            })}
          </div>
          <div className="mt-4 p-3 bg-blue-100 rounded-lg text-center">
            <p className="text-xs text-slate-600 font-bold">ממוצע כללי</p>
            <p className="text-3xl font-black text-blue-900">{progress.academicPerformance?.average || 0}%</p>
          </div>
        </div>

        {/* Attendance */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-blue-900 mb-4 border-b-2 border-blue-200 pb-2">📅 נוכחות</h2>
          <div className="grid grid-cols-4 gap-2">
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <p className="text-xs text-slate-600 font-bold">סה"כ ימים</p>
              <p className="text-2xl font-black text-purple-900">{progress.attendance?.totalDays}</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-xs text-slate-600 font-bold">נוכחות</p>
              <p className="text-2xl font-black text-green-900">{progress.attendance?.presentDays}</p>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <p className="text-xs text-slate-600 font-bold">היעדרות</p>
              <p className="text-2xl font-black text-red-900">{progress.attendance?.absentDays}</p>
            </div>
            <div className="text-center p-3 bg-amber-50 rounded-lg">
              <p className="text-xs text-slate-600 font-bold">מאוחר</p>
              <p className="text-2xl font-black text-amber-900">{progress.attendance?.lateDays}</p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-purple-100 rounded-lg text-center">
            <p className="text-xs text-slate-600 font-bold">אחוז נוכחות</p>
            <p className="text-3xl font-black text-purple-900">{progress.attendance?.attendancePercentage || 0}%</p>
          </div>
        </div>

        {/* Notes */}
        {progress.supportNotes && (
          <div className="mb-8 p-4 bg-slate-50 rounded-lg">
            <h2 className="text-lg font-bold text-slate-800 mb-2">📝 הערות ותמיכה</h2>
            <p className="text-slate-700 leading-relaxed">{progress.supportNotes}</p>
          </div>
        )}

        {/* Next Steps */}
        {progress.nextSteps && (
          <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-600">
            <h2 className="text-lg font-bold text-green-900 mb-2">→ צעדים הבאים</h2>
            <p className="text-green-800 leading-relaxed">{progress.nextSteps}</p>
          </div>
        )}
      </div>

      <button
        onClick={handleDownloadPDF}
        className="w-full bg-blue-900 text-white py-3 rounded-lg font-bold hover:bg-black transition flex items-center justify-center gap-2"
      >
        <Download className="w-5 h-5" />
        הורד כ-PDF
      </button>
    </div>
  );
}