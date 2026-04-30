import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json();
    const { registrationId, decision, schoolId, totalScore } = payload;

    if (!registrationId || !decision || !schoolId) {
      return Response.json(
        { error: 'Missing required fields: registrationId, decision, schoolId' },
        { status: 400 }
      );
    }

    // Fetch registration and school details
    const registration = await base44.asServiceRole.entities.Registration.get(registrationId);
    const schools = await base44.asServiceRole.entities.School.filter({ id: schoolId });
    const school = schools[0];

    if (!registration || !school) {
      return Response.json(
        { error: 'Registration or School not found' },
        { status: 404 }
      );
    }

    // Get communication settings
    const preferredChannel = school.communicationSettings?.preferredChannel || 'email';
    const enableAutomatedNotifications = school.communicationSettings?.enableAutomatedNotifications !== false;

    if (!enableAutomatedNotifications) {
      return Response.json({ message: 'Automated notifications disabled for this school' });
    }

    // Get template based on decision
    const templates = school.communicationSettings?.notificationTemplates || {};
    let templateKey = 'accepted';
    if (decision === 'דחייה') templateKey = 'rejected';
    else if (decision === 'רשימת המתנה') templateKey = 'waitlisted';
    else if (decision === 'על תנאי') templateKey = 'conditional';

    let messageTemplate = templates[templateKey] || getDefaultTemplate(decision);

    // Replace placeholders
    const studentName = registration.studentName;
    const schoolName = school.name;
    const messageContent = messageTemplate
      .replace('{{studentName}}', studentName)
      .replace('{{schoolName}}', schoolName)
      .replace('{{totalScore}}', totalScore || registration.totalScore)
      .replace('{{decision}}', decision);

    // Send notification via preferred channel
    let notificationStatus = 'pending';
    let errorMessage = null;

    if (preferredChannel === 'email' && registration.studentEmail) {
      try {
        await base44.integrations.Core.SendEmail({
          to: registration.studentEmail,
          subject: `החלטה בקשר לבקשת הקבלה שלך ל${schoolName}`,
          body: `שלום ${studentName},\n\n${messageContent}`
        });
        notificationStatus = 'sent';
      } catch (error) {
        notificationStatus = 'failed';
        errorMessage = error.message;
      }
    } else if (preferredChannel === 'whatsapp' && registration.parentPhone) {
      // Generate wa.me link for manual sending
      const encodedMessage = encodeURIComponent(messageContent);
      const phoneNumber = registration.parentPhone.replace(/\D/g, '');
      const waLink = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

      notificationStatus = 'pending';
      errorMessage = null;

      // Store wa.me link for user to manually send
      return Response.json({
        success: true,
        message: 'wa.me link generated',
        waLink,
        status: 'link_generated',
        instruction: 'לחצי על הקישור ושלחי את ההודעה ידנית'
      });
    }

    // Create notification record
    await base44.asServiceRole.entities.AdmissionNotification.create({
      schoolId,
      registrationId,
      studentName,
      studentEmail: registration.studentEmail,
      parentPhone: registration.parentPhone,
      decision,
      totalScore: totalScore || registration.totalScore,
      notificationChannel: preferredChannel,
      messageContent,
      status: notificationStatus,
      errorMessage,
      sentAt: new Date().toISOString()
    });

    // Update registration with decision
    await base44.asServiceRole.entities.Registration.update(registrationId, {
      decision,
      emailsSent: {
        ...registration.emailsSent,
        decision: notificationStatus === 'sent'
      }
    });

    return Response.json({
      success: true,
      message: `Notification sent via ${preferredChannel}`,
      status: notificationStatus,
      error: errorMessage
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});

function getDefaultTemplate(decision) {
  const templates = {
    'התקבלה': 'ברכות! התקבלת ל{{schoolName}}. הציון שלך: {{totalScore}}/100. אנא הצטרפי למערכת הקלטה עם כיתה בקרוב.',
    'דחייה': 'תודה על הגשת הבקשה ל{{schoolName}}. לצערנו, לא יכולנו להמשיך בתהליך. בהצלחה בחיפוש המוסד המתאים.',
    'רשימת המתנה': 'נוסחת {{studentName}}, אתך ברשימת המתנה שלנו ל{{schoolName}}. אנו נחזור אליך בהקדם עם החלטה סופית.',
    'על תנאי': 'התקבלת על תנאי ל{{schoolName}}. יש צורך בריאיון נוסף. אנא הודיעי לנו על זמינותך.'
  };
  return templates[decision] || 'החלטה זו בנושא הקבלה שלך';
}