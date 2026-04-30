import React, { useState } from 'react';
import { X } from 'lucide-react';
import { format } from 'date-fns';
import RegistrationDetailsModal from './RegistrationDetailsModal';

export default function HistoryModal({ 
  isOpen, 
  onClose, 
  registrations, 
  passThreshold, 
  onThresholdChange 
}) {
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  
  if (!isOpen) return null;
  
  // Filter to only show registrations (they should already be filtered by Admissions page)
  const filteredRegistrations = registrations || [];

  // Function to mask sensitive data
  const maskEmail = (email) => {
    if (!email) return '';
    const [username, domain] = email.split('@');
    if (username.length <= 2) return email;
    return `${username.substring(0, 2)}${'*'.repeat(Math.min(username.length - 2, 5))}@${domain}`;
  };

  const getStatusStyle = (decision) => {
    switch (decision) {
      case 'התקבלה':
        return 'bg-green-100 text-green-800';
      case 'על תנאי':
        return 'bg-amber-100 text-amber-800';
      case 'לא התקבלה':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-slate-100 text-slate-400';
    }
  };

  const sortedRegistrations = [...filteredRegistrations].sort((a, b) => 
    new Date(b.created_date) - new Date(a.created_date)
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-5xl w-full rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Header */}
        <div className="bg-blue-900 p-6 text-white flex justify-between items-center shadow-lg">
          <h2 className="text-2xl font-bold">מאגר הערכה מוסדי - תשפ"ז</h2>
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-2 rounded-lg flex items-center gap-2 border border-white/20">
              <label className="text-[10px] font-bold">סף מעבר:</label>
              <input
                type="number"
                value={passThreshold}
                onChange={(e) => onThresholdChange(parseInt(e.target.value) || 65)}
                className="bg-white text-blue-900 w-12 text-center rounded font-bold py-1"
              />
            </div>
            <button 
              onClick={onClose}
              className="text-3xl hover:opacity-70 transition-transform hover:scale-110"
            >
              <X className="w-8 h-8" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-8 overflow-y-auto flex-grow">
          {sortedRegistrations.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-lg font-bold">אין נתונים עדיין</p>
              <p className="text-sm mt-2">הנתונים שתשמרי יופיעו כאן</p>
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="text-slate-400 text-xs border-b">
                <tr>
                  <th className="p-3 text-right">שם התלמידה</th>
                  <th className="p-3 text-right">דוא"ל</th>
                  <th className="p-3 text-center font-black">ציון</th>
                  <th className="p-3 text-center">סטטוס</th>
                  <th className="p-3 text-center">תאריך</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRegistrations.map((reg) => (
                  <tr 
                    key={reg.id} 
                    onClick={() => setSelectedRegistration(reg)}
                    className="hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <td className="p-3 text-right font-bold text-slate-700 flex items-center gap-2">
                      {reg.studentName}
                      {reg.status === 'draft' && (
                        <span className="bg-amber-100 text-amber-700 text-[9px] px-2 py-0.5 rounded-full font-bold">
                          טיוטה
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right text-xs text-slate-500" title="מידע מוגן">
                      {maskEmail(reg.studentEmail)}
                    </td>
                    <td className={`p-3 text-center font-black ${
                      reg.totalScore >= passThreshold ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {reg.totalScore}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${getStatusStyle(reg.decision)}`}>
                        {reg.decision || 'בטיפול'}
                      </span>
                    </td>
                    <td className="p-3 text-center text-sm text-slate-500">
                      {reg.created_date ? format(new Date(reg.created_date), 'dd/MM/yyyy') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            )}
            </div>
            </div>

            {/* Registration Details Modal */}
            <RegistrationDetailsModal
            registration={selectedRegistration}
            isOpen={!!selectedRegistration}
            onClose={() => setSelectedRegistration(null)}
            />
            </div>
            );
            }