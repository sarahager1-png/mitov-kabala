import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { event, data, old_data } = await req.json();
    
    const schoolId = data.schoolId;
    if (!schoolId) {
      return Response.json({ error: 'Missing schoolId' }, { status: 400 });
    }

    // Get all admin users for this school
    const school = await base44.asServiceRole.entities.School.get(schoolId);
    const allUsers = await base44.asServiceRole.entities.User.list();
    const adminUsers = allUsers.filter(u => u.role === 'admin');

    const notifications = [];
    let emailSubject = '';
    let emailBody = '';

    // New registration submitted
    if (event.type === 'create' && data.status === 'complete') {
      emailSubject = `מועמדת חדשה: ${data.studentName}`;
      emailBody = `
        <div dir="rtl" style="font-family: Arial, sans-serif;">
          <h2>מועמדת חדשה הוגשה</h2>
          <p><strong>שם:</strong> ${data.studentName}</p>
          <p><strong>מייל:</strong> ${data.studentEmail || 'לא צוין'}</p>
          <p><strong>בית ספר קודם:</strong> ${data.prevSchool || 'לא צוין'}</p>
          <p><strong>ציון:</strong> ${data.totalScore || 0}</p>
          <p><a href="${Deno.env.get('APP_URL')}/#/Admissions">לחץ כאן לצפייה במערכת</a></p>
        </div>
      `;

      for (const admin of adminUsers) {
        notifications.push({
          userId: admin.id,
          title: 'מועמדת חדשה',
          body: `${data.studentName} הגישה מועמדות`,
          type: 'new_registration',
          registrationId: data.id,
          studentName: data.studentName,
          isRead: false
        });
      }
    }

    // Decision changed
    if (event.type === 'update' && old_data?.decision !== data.decision && data.decision) {
      emailSubject = `שינוי החלטה: ${data.studentName}`;
      emailBody = `
        <div dir="rtl" style="font-family: Arial, sans-serif;">
          <h2>החלטה עודכנה</h2>
          <p><strong>שם:</strong> ${data.studentName}</p>
          <p><strong>החלטה חדשה:</strong> ${data.decision}</p>
          <p><strong>החלטה קודמת:</strong> ${old_data?.decision || 'בטיפול'}</p>
          <p><strong>ציון:</strong> ${data.totalScore || 0}</p>
          <p><a href="${Deno.env.get('APP_URL')}/#/Admissions">לחץ כאן לצפייה במערכת</a></p>
        </div>
      `;

      for (const admin of adminUsers) {
        notifications.push({
          userId: admin.id,
          title: 'שינוי החלטה',
          body: `${data.studentName} - ${data.decision}`,
          type: 'decision_changed',
          registrationId: data.id,
          studentName: data.studentName,
          isRead: false
        });
      }
    }

    // Status requires immediate attention (low score + pending)
    if (data.totalScore < 65 && (data.decision === 'בטיפול' || !data.decision)) {
      emailSubject = `דורש טיפול מיידי: ${data.studentName}`;
      emailBody = `
        <div dir="rtl" style="font-family: Arial, sans-serif;">
          <h2>מועמדת דורשת טיפול מיידי</h2>
          <p><strong>שם:</strong> ${data.studentName}</p>
          <p><strong>ציון:</strong> ${data.totalScore || 0}</p>
          <p><strong>סיבה:</strong> ציון נמוך מסף הקבלה והמועמדת עדיין בטיפול</p>
          <p><a href="${Deno.env.get('APP_URL')}/#/Admissions">לחץ כאן לטיפול במועמדת</a></p>
        </div>
      `;

      for (const admin of adminUsers) {
        notifications.push({
          userId: admin.id,
          title: '🚨 דורש טיפול מיידי',
          body: `${data.studentName} - ציון ${data.totalScore}`,
          type: 'urgent_attention',
          registrationId: data.id,
          studentName: data.studentName,
          isRead: false
        });
      }
    }

    // Interview scheduled
    if (event.type === 'update' && old_data?.interviewDate !== data.interviewDate && data.interviewDate) {
      emailSubject = `ראיון נקבע: ${data.studentName}`;
      emailBody = `
        <div dir="rtl" style="font-family: Arial, sans-serif;">
          <h2>ראיון נקבע</h2>
          <p><strong>שם:</strong> ${data.studentName}</p>
          <p><strong>תאריך ראיון:</strong> ${new Date(data.interviewDate).toLocaleString('he-IL')}</p>
          <p><a href="${Deno.env.get('APP_URL')}/#/InterviewManagement">לחץ כאן לניהול ראיונות</a></p>
        </div>
      `;

      for (const admin of adminUsers) {
        notifications.push({
          userId: admin.id,
          title: 'ראיון נקבע',
          body: `${data.studentName} - ${new Date(data.interviewDate).toLocaleDateString('he-IL')}`,
          type: 'interview_scheduled',
          registrationId: data.id,
          studentName: data.studentName,
          isRead: false
        });
      }
    }

    // Create notifications in DB
    if (notifications.length > 0) {
      await base44.asServiceRole.entities.Notification.bulkCreate(notifications);
    }

    // Send email to admins (optional - only if there's content)
    if (emailSubject && emailBody && adminUsers.length > 0) {
      for (const admin of adminUsers) {
        try {
          await base44.asServiceRole.integrations.Core.SendEmail({
            to: admin.email,
            subject: `[${school?.name || 'מערכת מיטוב'}] ${emailSubject}`,
            body: emailBody
          });
        } catch (error) {
          console.error('Failed to send email to', admin.email, error);
        }
      }
    }

    return Response.json({ 
      success: true, 
      notificationsCreated: notifications.length,
      emailsSent: adminUsers.length 
    });

  } catch (error) {
    console.error('Notification error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});