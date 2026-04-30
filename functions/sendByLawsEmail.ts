import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { registrationId, studentName, studentEmail, customMessage, schoolId, senderName } = await req.json();

    if (!registrationId || !studentName || !studentEmail || !customMessage) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get school info for signature
    let schoolName = '';
    try {
      if (schoolId) {
        const school = await base44.entities.School.get(schoolId);
        schoolName = school?.name || '';
      }
    } catch (error) {
      console.error('Error fetching school:', error);
    }

    // Build email body
    const emailBody = `${customMessage}\n\n*** תקנון בית הספר מצורף למייל זה ***\n\nבברכה,\n${senderName || 'מנהלת בית הספר'}\n${schoolName || 'בית הספר'}`;

    // Send email
    await base44.integrations.Core.SendEmail({
      to: studentEmail,
      subject: `תקנון בית הספר ${schoolName || ''}`,
      body: emailBody
    });

    // Create notification
    await base44.entities.Notification.create({
      userId: user.id,
      title: 'מייל תקנון נשלח',
      body: `מייל תקנון נשלח ל${studentName}`,
      type: 'email',
      registrationId: registrationId,
      studentName: studentName,
      isRead: false
    });

    return Response.json({ success: true, message: 'Email sent' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});