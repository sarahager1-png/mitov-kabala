import React from 'react';
import { Filter, SortAsc, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function FilterAndSort({ 
  filters, 
  onFilterChange, 
  sortBy, 
  onSortChange,
  schools 
}) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm p-6 mb-6 border border-slate-200 dark:border-slate-700">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-blue-900 dark:text-blue-400" />
        <h2 className="text-xl font-bold text-blue-900 dark:text-blue-300">סינון ומיון</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Sort By */}
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1">
            <SortAsc className="w-4 h-4" />
            מיין לפי
          </label>
          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger className="w-full dark:bg-slate-700 dark:border-slate-600 dark:text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="-totalScore">ציון - גבוה לנמוך</SelectItem>
              <SelectItem value="totalScore">ציון - נמוך לגבוה</SelectItem>
              <SelectItem value="-created_date">תאריך - חדש לישן</SelectItem>
              <SelectItem value="created_date">תאריך - ישן לחדש</SelectItem>
              <SelectItem value="studentName">שם - א-ת</SelectItem>
              <SelectItem value="-studentName">שם - ת-א</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter by Stage */}
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            שלב בתהליך
          </label>
          <Select value={filters.stage || 'all'} onValueChange={(val) => onFilterChange({ ...filters, stage: val })}>
            <SelectTrigger className="w-full dark:bg-slate-700 dark:border-slate-600 dark:text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">הכל</SelectItem>
              <SelectItem value="draft">טיוטה</SelectItem>
              <SelectItem value="submitted">נשלח</SelectItem>
              <SelectItem value="interview_scheduled">ראיון מתוזמן</SelectItem>
              <SelectItem value="interviewed">רואיין</SelectItem>
              <SelectItem value="accepted_conditional">התקבלה על תנאי</SelectItem>
              <SelectItem value="second_interview_needed">דרוש ראיון נוסף</SelectItem>
              <SelectItem value="accepted_final">התקבלה</SelectItem>
              <SelectItem value="rejected_final">נדחתה</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter by Decision */}
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            החלטה
          </label>
          <Select value={filters.decision || 'all'} onValueChange={(val) => onFilterChange({ ...filters, decision: val })}>
            <SelectTrigger className="w-full dark:bg-slate-700 dark:border-slate-600 dark:text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">הכל</SelectItem>
              <SelectItem value="התקבלה">התקבלה</SelectItem>
              <SelectItem value="על תנאי">על תנאי</SelectItem>
              <SelectItem value="לא התקבלה">לא התקבלה</SelectItem>
              <SelectItem value="בטיפול">בטיפול</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Filter by Score Range */}
        <div>
          <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
            טווח ציונים
          </label>
          <Select value={filters.scoreRange || 'all'} onValueChange={(val) => onFilterChange({ ...filters, scoreRange: val })}>
            <SelectTrigger className="w-full dark:bg-slate-700 dark:border-slate-600 dark:text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">הכל</SelectItem>
              <SelectItem value="high">90-100</SelectItem>
              <SelectItem value="good">75-89</SelectItem>
              <SelectItem value="medium">65-74</SelectItem>
              <SelectItem value="low">0-64</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Active Filters Display */}
      {(filters.stage !== 'all' || filters.decision !== 'all' || filters.scoreRange !== 'all') && (
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-sm text-slate-600 dark:text-slate-400 font-bold">סינונים פעילים:</span>
          {filters.stage !== 'all' && (
            <button
              onClick={() => onFilterChange({ ...filters, stage: 'all' })}
              className="bg-blue-100 text-blue-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 hover:bg-blue-200"
            >
              שלב: {filters.stage}
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.decision !== 'all' && (
            <button
              onClick={() => onFilterChange({ ...filters, decision: 'all' })}
              className="bg-green-100 text-green-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 hover:bg-green-200"
            >
              החלטה: {filters.decision}
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.scoreRange !== 'all' && (
            <button
              onClick={() => onFilterChange({ ...filters, scoreRange: 'all' })}
              className="bg-purple-100 text-purple-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 hover:bg-purple-200"
            >
              ציון: {filters.scoreRange}
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            onClick={() => onFilterChange({ stage: 'all', decision: 'all', scoreRange: 'all' })}
            className="bg-red-100 text-red-900 px-3 py-1 rounded-full text-xs font-bold hover:bg-red-200"
          >
            נקה הכל
          </button>
        </div>
      )}
    </div>
  );
}