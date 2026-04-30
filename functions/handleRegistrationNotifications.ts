import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json();
    
    const { event, data, old_data } = payload;
    
    if (!data) {
      return Response.json({ success: true, message: 'No data to process' });
    }

    const registration = data;
    const previousData = old_data;
    
    const notifications = [];

    // 1. הגשת מועמדות חדשה
    if (event.type === 'create') {
      notifications.push({
        title: `📝 מועמדות חדשה - ${registration.studentName}`,
        body: `הוגשה מועמדות חדשה מ${registration.studentName} מבית ספר ${registration.prevSchool || 'לא צוין'}. ציון ראשוני: ${registration.totalScore || 0}`,
        type: 'decision',
        registrationId: registration.id,
        studentName: registration.studentName
      });
    }

    // 2-4. עדכונים להרישום קיים
    if (event.type === 'update' && previousData) {
      const passThreshold = 65; // ערך ברירת מחדל, יכול להיות מעדכן דרך settings
      const previousScore = previousData.totalScore || 0;
      const currentScore = registration.totalScore || 0;
      const previousDecision = previousData.decision;
      const currentDecision = registration.decision;

      // 2. מועמדת שעברה את סף הקבלה
      if (previousScore < passThreshold && currentScore >= passThreshold) {
        notifications.push({
          title: `✅ עברה סף קבלה - ${registration.studentName}`,
          body: `${registration.studentName} עברה את סף הקבלה (${currentScore}/100)`,
          type: 'decision',
          registrationId: registration.id,
          studentName: registration.studentName
        });
      }

      // 3. מועמדת שנדרש בירור נוסף
      if (currentDecision === 'על תנאי' && previousDecision !== 'על תנאי') {
        notifications.push({
          title: `🔍 בירור נוסף נדרש - ${registration.studentName}`,
          body: `${registration.studentName} סומנה לבירור נוסף וראיון שני`,
          type: 'decision',
          registrationId: registration.id,
          studentName: registration.studentName
        });
      }

      // 4. מועמדת שקיבלה החלטה סופית
      if ((currentDecision === 'התקבלה' || currentDecision === 'לא התקבלה') && 
          previousDecision !== currentDecision) {
        const emoji = currentDecision === 'התקבלה' ? '🎉' : '❌';
        const message = currentDecision === 'התקבלה' ? 'התקבלה' : 'נדחתה';
        
        notifications.push({
          title: `${emoji} החלטה סופית - ${registration.studentName}`,
          body: `${registration.studentName} ${message} להמסד`,
          type: 'decision',
          registrationId: registration.id,
          studentName: registration.studentName
        });
      }
    }

    // צור Notification records עבור כל המנהלים
    if (notifications.length > 0) {
      const users = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
      
      for (const notif of notifications) {
        for (const user of users) {
          await base44.asServiceRole.entities.Notification.create({
            userId: user.id,
          title: notif.title,
          body: notif.body,
          type: notif.type,
          registrationId: notif.registrationId,
          studentName: notif.studentName,
          isRead: false
          });
        }
      }
    }

    return Response.json({ 
      success: true, 
      notificationsCreated: notifications.length 
    });
  } catch (error) {
    console.error('Error in handleRegistrationNotifications:', error);
    return Response.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
});