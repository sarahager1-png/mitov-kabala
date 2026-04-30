import React from 'react';
import { Edit2, Trash2, Users, Mail, Phone, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

export default function SchoolCard({ school, onEdit, onDelete, onAssignUsers }) {
  return (
    <Card className="bg-white shadow-sm hover:shadow-lg transition">
      <CardContent className="p-6">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-bold text-blue-900">{school.name}</h3>
              <p className="text-xs text-slate-400 mt-1">ID: {school.id}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onEdit}
                className="p-2 bg-blue-50 text-blue-900 rounded-lg hover:bg-blue-100 transition"
                title="ערוך"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={onDelete}
                className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                title="מחק"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="space-y-2 text-sm">
            {school.principal && (
              <p className="text-slate-600">
                <span className="font-bold">מנהל/ת:</span> {school.principal}
              </p>
            )}
            {school.email && (
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="w-4 h-4 text-slate-400" />
                <a href={`mailto:${school.email}`} className="hover:text-blue-900">
                  {school.email}
                </a>
              </div>
            )}
            {school.phone && (
              <div className="flex items-center gap-2 text-slate-600">
                <Phone className="w-4 h-4 text-slate-400" />
                <a href={`tel:${school.phone}`} className="hover:text-blue-900">
                  {school.phone}
                </a>
              </div>
            )}
            {school.address && (
              <div className="flex items-center gap-2 text-slate-600">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>
                  {school.address}
                  {school.city && `, ${school.city}`}
                </span>
              </div>
            )}
          </div>

          {/* Assign Users Button */}
          <button
            onClick={onAssignUsers}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 rounded-lg font-bold hover:bg-slate-100 transition border border-slate-200"
          >
            <Users className="w-4 h-4" />
            הקצה משתמשים
          </button>
        </div>
      </CardContent>
    </Card>
  );
}