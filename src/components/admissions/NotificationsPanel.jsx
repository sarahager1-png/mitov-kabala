import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, X, CheckCircle2, Mail, AlertCircle, Calendar, FileText } from 'lucide-react';

export default function NotificationsPanel() {
  const queryClient = useQueryClient();
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Get current user
  useEffect(() => {
    base44.auth.me().then(user => setCurrentUser(user)).catch(() => {});
  }, []);

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications', currentUser?.id],
    queryFn: async () => {
      if (!currentUser?.id) return [];
      return await base44.entities.Notification.filter(
        { userId: currentUser.id, isRead: false },
        '-created_date'
      );
    },
    enabled: !!currentUser?.id
  });

  // Real-time subscription to new notifications
  useEffect(() => {
    if (!currentUser?.id) return;
    
    const unsubscribe = base44.entities.Notification.subscribe((event) => {
      if (event.type === 'create' && event.data.userId === currentUser.id && !event.data.isRead) {
        queryClient.invalidateQueries({ queryKey: ['notifications', currentUser.id] });
      } else if (event.type === 'update') {
        queryClient.invalidateQueries({ queryKey: ['notifications', currentUser.id] });
      }
    });

    return unsubscribe;
  }, [currentUser?.id, queryClient]);

  useEffect(() => {
    setUnreadCount(notifications.length);
  }, [notifications]);

  const markAsRead = async (id) => {
    await base44.entities.Notification.update(id, { isRead: true });
    queryClient.invalidateQueries({ queryKey: ['notifications', currentUser?.id] });
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new_registration': return <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />;
      case 'decision_changed': return <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />;
      case 'urgent_attention': return <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />;
      case 'interview_reminder': return <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />;
      case 'interview_scheduled': return <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />;
      case 'decision': return <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />;
      case 'email': return <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />;
      default: return <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-slate-600" />;
    }
  };

  return (
    <div className="relative">
      {/* Bell Icon */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-white/10 dark:hover:bg-white/20 rounded-lg transition min-h-[44px] min-w-[44px] flex items-center justify-center">

        <Bell className="text-white w-5 h-5" />
        {unreadCount > 0 &&
        <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        }
      </button>

      {/* Dropdown */}
      {isOpen &&
      <div className="fixed md:absolute left-0 right-0 md:left-auto md:right-auto bottom-0 md:bottom-auto md:mt-2 md:w-80 bg-white dark:bg-slate-800 rounded-t-xl md:rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 md:w-80">
          <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-t-xl sm:p-4 border-b border-slate-100 dark:border-slate-600 flex justify-between items-center sticky top-0 md:rounded-t-none">
            <h3 className="font-bold text-slate-700 dark:text-white text-sm sm:text-base">התראות</h3>
            <button onClick={() => setIsOpen(false)} className="hover:opacity-70 min-h-[44px] min-w-[44px] flex items-center justify-center">
              <X className="w-4 h-4 text-slate-400 dark:text-slate-300" />
            </button>
          </div>

          {notifications.length === 0 ?
        <div className="p-6 sm:p-8 text-center text-slate-400 dark:text-slate-500">
              <Bell className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p className="text-xs sm:text-sm font-bold">אין התראות חדשות</p>
            </div> :

        <div className="max-h-96 overflow-y-auto">
              {notifications.map((notif) =>
          <div
            key={notif.id}
            className="p-3 sm:p-4 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition cursor-pointer active:bg-slate-100 dark:active:bg-slate-700 md:active:bg-slate-50"
            onClick={() => {
              markAsRead(notif.id);
              setIsOpen(false);
            }}>

                  <div className="flex gap-2 sm:gap-3">
                    <div className="flex-shrink-0 mt-0.5 sm:mt-1">
                      {getNotificationIcon(notif.type)}
                    </div>
                    <div className="flex-grow min-w-0">
                      <p className="font-bold text-xs sm:text-sm text-slate-700 dark:text-white break-words">{notif.title}</p>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-1 break-words">{notif.body}</p>
                      {notif.studentName &&
                <p className="text-[11px] sm:text-xs font-bold text-slate-600 dark:text-slate-300 mt-2 break-words">
                          {notif.studentName}
                        </p>
                }
                      <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1">
                        {new Date(notif.created_date).toLocaleString('he-IL', { 
                          day: 'numeric', 
                          month: 'short', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                </div>
          )}
            </div>
        }
        </div>
      }
    </div>);

}