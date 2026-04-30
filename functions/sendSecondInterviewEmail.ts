import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json();
    const { studentName, studentEmail, parentName, schoolName, letterContent } = payload;

    if (!studentEmail || !studentName) {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const emailBody = `
${letterContent}

בברכה,
צוות ההקבלות
${schoolName}
    `;

    await base44.integrations.Core.SendEmail({
      to: studentEmail,
      subject: `ראיון נוסף - בקשת ההקבלה שלך ל${schoolName}`,
      body: emailBody
    });

    return Response.json({
      success: true,
      message: 'Email sent successfully'
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
});