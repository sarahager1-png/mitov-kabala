import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    // Get all registrations with upcoming interviews in next 24 hours
    const allRegistrations = await base44.asServiceRole.entities.Registration.list();
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    const upcomingInterviews = allRegistrations.filter(reg => {
      if (!reg.interviewDate) return false;
      const interviewDate = new Date(reg.interviewDate);
      return interviewDate > now && interviewDate <= tomorrow;
    });

    if (upcomingInterviews.length === 0) {
      return Response.json({ success: true, upcomingInterviews: 0 });
    }

    // Get all admin users
    const allUsers = await base44.asServiceRole.entities.User.list();
    const adminUsers = allUsers.filter(u => u.role === 'admin');

    const notifications = [];
    
    for (const interview of upcomingInterviews) {
      const interviewDate = new Date(interview.interviewDate);
      const hoursUntil = Math.floor((interviewDate - now) / (1000 * 60 * 60));
      
      for (const admin of adminUsers) {
        notifications.push({
          userId: admin.id,
          title: '⏰ תזכורת ראיון',
          body: `${interview.studentName} - בעוד ${hoursUntil} שעות`,
          type: 'interview_reminder',
          registrationId: interview.id,
          studentName: interview.studentName,
          isRead: false
        });
      }

      // Send email reminder
      for (const admin of adminUsers) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: admin.email,
            subject: `תזכורת ראיון: ${interview.studentName}`,
            body: `
              <div dir="rtl" style="font-family: Arial, sans-serif;">
                <h2>תזכורת לראיון קרב</h2>
                <p><strong>שם:</strong> ${interview.studentName}</p>
                <p><strong>תאריך ראיון:</strong> ${interviewDate.toLocaleString('he-IL')}</p>
                <p><strong>זמן עד הראיון:</strong> ${hoursUntil} שעות</p>
                <p><a href="${Deno.env.get('APP_URL')}/#/InterviewManagement">לחץ כאן לניהול ראיונות</a></p>
              </div>
            `
          });
        } catch (error) {
          console.error('Failed to send reminder email:', error);
        }
      }
    }

    // Create notifications
    if (notifications.length > 0) {
      await base44.asServiceRole.entities.Notification.bulkCreate(notifications);
    }

    return Response.json({ 
      success: true, 
      upcomingInterviews: upcomingInterviews.length,
      notificationsCreated: notifications.length
    });

  } catch (error) {
    console.error('Interview reminder error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});