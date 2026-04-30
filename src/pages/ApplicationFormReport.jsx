import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Search, Download, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ApplicationDetails from '@/components/reports/ApplicationDetails';

export default function ApplicationFormReport() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Get current user
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  // Fetch registrations for current school
  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', currentUser?.schoolId],
    queryFn: () => {
      if (!currentUser?.schoolId) return [];
      return base44.entities.Registration.filter(
        { schoolId: currentUser.schoolId },
        '-created_date'
      );
    },
    enabled: !!currentUser?.schoolId
  });

  // Filter students by search term
  const filteredStudents = useMemo(() => {
    if (!searchTerm) return registrations;
    const term = searchTerm.toLowerCase();
    return registrations.filter(reg =>
      reg.studentName.toLowerCase().includes(term) ||
      (reg.studentEmail && reg.studentEmail.toLowerCase().includes(term))
    );
  }, [registrations, searchTerm]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#fcfaf7] p-4 md:p-6" dir="rtl">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-blue-900">דוח מועמדות מפורט</h1>
              <p className="text-slate-500 text-sm mt-1">חפש וצפה בפרטים מלאים של כל תלמידה</p>
            </div>
            <Link
              to={createPageUrl('Admissions')}
              className="bg-blue-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-black transition flex items-center gap-2 shadow-lg text-sm print:hidden"
            >
              <ArrowRight className="w-4 h-4" />
              חזרה לטופס
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Search Column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-6">
              <div className="space-y-4">
                {/* Search Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                    חפש תלמידה
                  </label>
                  <div className="relative">
                    <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="לפי שם או דוא״ל..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full border border-slate-200 rounded-lg py-2 pr-10 pl-3 focus:ring-2 focus:ring-blue-900/20 focus:border-blue-900 outline-none"
                    />
                  </div>
                </div>

                {/* Results Count */}
                <div className="text-xs text-slate-500">
                  {filteredStudents.length} תלמידה
                </div>

                {/* Students List */}
                <div className="space-y-2 max-h-[600px] overflow-y-auto">
                  {filteredStudents.length === 0 ? (
                    <p className="text-center text-slate-400 text-sm py-6">אין תלמידות תואמות</p>
                  ) : (
                    filteredStudents.map(student => (
                      <button
                        key={student.id}
                        onClick={() => setSelectedStudent(student)}
                        className={`w-full text-right p-3 rounded-lg transition border-2 ${
                          selectedStudent?.id === student.id
                            ? 'border-blue-900 bg-blue-50'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <p className="font-bold text-sm text-slate-800">{student.studentName}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          ציון: <span className="font-bold">{student.totalScore}</span>
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Details Column */}
          <div className="lg:col-span-2">
            {selectedStudent ? (
              <div className="space-y-6">
                {/* Print Button */}
                <button
                  onClick={handlePrint}
                  className="bg-blue-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-black transition flex items-center gap-2 shadow-lg text-sm print:hidden ml-auto"
                >
                  <Download className="w-4 h-4" />
                  הדפס דוח
                </button>

                {/* Student Details */}
                <ApplicationDetails student={selectedStudent} />
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                <p className="text-slate-400 text-lg font-bold">בחר תלמידה כדי לצפות בפרטים</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Print Styles */}
      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { background: white; padding: 0; }
          .bg-\\[\\#fcfaf7\\] { background: white; }
        }
      `}</style>
    </div>
  );
}