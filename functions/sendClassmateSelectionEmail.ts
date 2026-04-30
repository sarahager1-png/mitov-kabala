import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { registrationId, schoolId, studentName, studentEmail, totalScore } = await req.json();

    if (!registrationId || !schoolId || !studentEmail) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Build selection link with proper hash routing
    const appUrl = Deno.env.get('APP_URL') || 'http://localhost:5173';
    const cleanAppUrl = appUrl.endsWith('/') ? appUrl.slice(0, -1) : appUrl;
    const selectionUrl = `${cleanAppUrl}/#/SelectClassmates?schoolId=${schoolId}&registrationId=${registrationId}&studentName=${encodeURIComponent(studentName)}&studentEmail=${encodeURIComponent(studentEmail)}`;

    // Send email with better formatting
    await base44.integrations.Core.SendEmail({
      to: studentEmail,
      subject: `ברוכה הבאה! 💕 בחרי חברות לכיתה`,
      body: `
שלום ${studentName},

ברוכה הבאה לבית הספר! 🎉

הגיע הזמן לבחור 3 חברות שתרצי שיהיו איתך בכיתה - זהו חלק חשוב מיצירת סביבה חברותית טובה.

בחרי בחוכמה וגם בלב - זה הוא הזדמנות멋진 לתכננן את שנתך הבאה! 💕

👇 לחצי על הקישור כדי לבחור:
${selectionUrl}

תהי בטוחה שהבחירה שלך חשובה מאוד לנו!

בהצלחה ובברכה,
צוות בית הספר
      `
    });

    return Response.json({ 
      success: true, 
      message: 'Email sent successfully' 
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});