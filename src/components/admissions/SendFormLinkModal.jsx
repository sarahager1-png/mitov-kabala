import React, { useState } from 'react';
import { X, Copy, MessageCircle, Mail } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function SendFormLinkModal({ isOpen, onClose, studentName, parentPhone, parentEmail }) {
  const [recipientEmail, setRecipientEmail] = useState(parentEmail || '');
  const [recipientPhone, setRecipientPhone] = useState(parentPhone || '');

  const formLink = `${window.location.origin}#/ApplicationForm`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(formLink);
    toast.success('הקישור הועתק לחיתוך');
  };

  const handleWhatsApp = () => {
    if (!recipientPhone) {
      toast.error('אנא הזיני מספר טלפון');
      return;
    }
    const message = `שלום, היא קישור לטופס הרישום של ${studentName}:\n${formLink}`;
    const phoneWithCountryCode = recipientPhone.startsWith('+972') || recipientPhone.startsWith('972') 
      ? recipientPhone 
      : '+972' + (recipientPhone.startsWith('0') ? recipientPhone.substring(1) : recipientPhone);
    const whatsappUrl = `https://wa.me/${phoneWithCountryCode.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleEmail = () => {
    if (!recipientEmail) {
      toast.error('אנא הזיני כתובת מייל');
      return;
    }
    const subject = `קישור טופס רישום - ${studentName}`;
    const body = `שלום,\n\nהנה הקישור לטופס רישום של ${studentName}:\n${formLink}\n\nתודה!`;
    const mailtoUrl = `mailto:${recipientEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="bg-green-600 p-4 text-white flex justify-between items-center border-b">
          <h3 className="font-bold text-lg">שלחי קישור רישום</h3>
          <button onClick={onClose} className="hover:opacity-70">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-3">
            <p className="text-xs text-blue-900 font-bold">📋 קישור הרישום:</p>
            <p className="text-xs text-blue-700 font-mono break-all mt-1">{formLink}</p>
            <Button
              onClick={handleCopyLink}
              variant="outline"
              size="sm"
              className="w-full mt-2"
            >
              <Copy className="w-4 h-4 ml-2" />
              העתק קישור
            </Button>
          </div>

          {/* WhatsApp Option */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">שלח דרך WhatsApp</label>
            <div className="flex gap-2">
              <Input
                type="tel"
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="0501234567 או +972501234567"
                className="flex-1"
              />
              <Button
                onClick={handleWhatsApp}
                className="bg-green-500 hover:bg-green-600 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 ml-2" />
                שלח
              </Button>
            </div>
          </div>

          {/* Email Option */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-700">שלח בדוא"ל</label>
            <div className="flex gap-2">
              <Input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="כתובת דוא״ל"
                className="flex-1"
              />
              <Button
                onClick={handleEmail}
                className="bg-blue-600 hover:bg-blue-700 whitespace-nowrap"
              >
                <Mail className="w-4 h-4 ml-2" />
                שלח
              </Button>
            </div>
          </div>

          {/* Close Button */}
          <Button
            onClick={onClose}
            variant="outline"
            className="w-full"
          >
            סגור
          </Button>
        </div>
      </div>
    </div>
  );
}