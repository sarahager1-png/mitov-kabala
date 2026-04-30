import React from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';

export default function ExportButton({ registrations, fileName = 'registrations' }) {
  const exportToCSV = () => {
    if (!registrations || registrations.length === 0) {
      toast.error('אין נתונים לייצוא');
      return;
    }

    // Define columns
    const headers = [
      'שם התלמידה',
      'מייל',
      'מוסד קודם',
      'ציון כולל',
      'החלטה',
      'שלב בתהליך',
      'תאריך יצירה',
      'תאריך ראיון',
      'חסידות',
      'אנגלית',
      'מתמטיקה',
      'ביטוי',
      'רוחניות',
      'התנהגות',
      'תקנון',
      'חברתי',
      'בונוס חבד',
      'תגיות'
    ];

    // Convert registrations to CSV rows
    const rows = registrations.map(reg => [
      reg.studentName || '',
      reg.studentEmail || '',
      reg.prevSchool || '',
      reg.totalScore || 0,
      reg.decision || 'בטיפול',
      reg.applicationStage || 'draft',
      reg.created_date ? new Date(reg.created_date).toLocaleDateString('he-IL') : '',
      reg.interviewDate ? new Date(reg.interviewDate).toLocaleDateString('he-IL') : '',
      reg.grades?.chassidut || '',
      reg.grades?.english || '',
      reg.grades?.math || '',
      reg.grades?.expression || '',
      reg.suitability?.spiritual || '',
      reg.suitability?.behavior || '',
      reg.suitability?.bylaws || '',
      reg.suitability?.social || '',
      reg.bonuses?.chabad ? 'כן' : 'לא',
      (reg.tags || []).join('; ')
    ]);

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Add BOM for Hebrew support
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`${registrations.length} רשומות יוצאו בהצלחה`);
  };

  return (
    <button
      onClick={exportToCSV}
      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition shadow-md"
    >
      <Download className="w-4 h-4" />
      ייצוא ל-CSV
    </button>
  );
}