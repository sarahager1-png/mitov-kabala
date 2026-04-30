import React, { useState } from 'react';
import { Tag, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

export default function TagsManager({ tags = [], onTagsUpdate, registrationId }) {
  const [newTag, setNewTag] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const predefinedTags = [
    'עדיפות גבוהה',
    'דורש מעקב',
    'צרכים מיוחדים',
    'הישג מצטיין',
    'תמיכה לימודית',
    'ממתין למסמכים',
    'בהמתנה'
  ];

  const handleAddTag = (tag) => {
    if (!tag) return;
    if (tags.includes(tag)) {
      toast.error('התגית כבר קיימת');
      return;
    }
    const updatedTags = [...tags, tag];
    onTagsUpdate(updatedTags);
    setNewTag('');
    setIsAdding(false);
    toast.success('תגית נוספה');
  };

  const handleRemoveTag = (tagToRemove) => {
    const updatedTags = tags.filter(t => t !== tagToRemove);
    onTagsUpdate(updatedTags);
    toast.success('תגית הוסרה');
  };

  const tagColors = [
    'bg-blue-100 text-blue-900 border-blue-200',
    'bg-purple-100 text-purple-900 border-purple-200',
    'bg-green-100 text-green-900 border-green-200',
    'bg-amber-100 text-amber-900 border-amber-200',
    'bg-red-100 text-red-900 border-red-200',
    'bg-pink-100 text-pink-900 border-pink-200',
    'bg-indigo-100 text-indigo-900 border-indigo-200'
  ];

  const getTagColor = (index) => tagColors[index % tagColors.length];

  return (
    <div className="bg-slate-50 rounded-xl p-4 border-2 border-slate-200">
      <div className="flex items-center gap-2 mb-3">
        <Tag className="w-4 h-4 text-slate-600" />
        <h3 className="text-sm font-bold text-slate-700">תגיות</h3>
      </div>

      {/* Display Tags */}
      <div className="flex flex-wrap gap-2 mb-3">
        {tags.length === 0 ? (
          <p className="text-xs text-slate-400">אין תגיות</p>
        ) : (
          tags.map((tag, index) => (
            <span
              key={index}
              className={`px-3 py-1 rounded-full text-xs font-bold border-2 flex items-center gap-1 ${getTagColor(index)}`}
            >
              {tag}
              <button
                onClick={() => handleRemoveTag(tag)}
                className="hover:opacity-70"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* Add Tag Section */}
      {isAdding ? (
        <div className="space-y-2">
          <input
            type="text"
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddTag(newTag)}
            placeholder="הקלד תגית חדשה..."
            className="w-full border-2 border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-900"
            autoFocus
          />
          <div className="flex flex-wrap gap-1">
            {predefinedTags.map(tag => (
              <button
                key={tag}
                onClick={() => handleAddTag(tag)}
                className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-1 rounded text-xs font-bold"
              >
                {tag}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleAddTag(newTag)}
              className="flex-1 bg-blue-900 text-white py-2 rounded-lg text-xs font-bold hover:bg-black"
            >
              הוסף
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setNewTag('');
              }}
              className="px-4 bg-slate-200 text-slate-700 py-2 rounded-lg text-xs font-bold hover:bg-slate-300"
            >
              ביטול
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="w-full border-2 border-dashed border-slate-300 rounded-lg py-2 text-sm font-bold text-slate-600 hover:border-blue-900 hover:text-blue-900 transition flex items-center justify-center gap-1"
        >
          <Plus className="w-4 h-4" />
          הוסף תגית
        </button>
      )}
    </div>
  );
}