import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { parentEmail, parentName, schoolId, schoolName, studentName, appUrl } = body;

    if (!parentEmail || !schoolId) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const formLink = `${appUrl}/#/ApplicationForm?ref=${schoolId}`;

    const emailHtml = `
      <div dir="rtl" style="font-family: Arial, sans-serif; color: #333; background: linear-gradient(to bottom, #f0f4f8, #fff); padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; padding: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <h1 style="color: #1e40af; margin-top: 0; text-align: right;">הזמנה למילוי טופס רישום</h1>
          
          <p style="font-size: 16px; line-height: 1.6; text-align: right;">
            שלום ${parentName || 'הורה יקר/ה'},
          </p>
          
          <p style="font-size: 16px; line-height: 1.6; text-align: right;">
            אתם מוזמנים למלא את טופס הרישום לבית הספר <strong>${schoolName || 'שלנו'}</strong>.
          </p>

          ${studentName ? `<p style="font-size: 15px; line-height: 1.6; text-align: right; background: #f0f4f8; padding: 15px; border-right: 4px solid #1e40af; border-radius: 4px;">
            <strong>שם התלמידה:</strong> ${studentName}
          </p>` : ''}
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${formLink}" style="display: inline-block; background: linear-gradient(to left, #1e40af, #3b82f6); color: white; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
              → לחצי לפתיחת הטופס ←
            </a>
          </div>
          
          <p style="font-size: 13px; text-align: right; color: #666; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
            אם הקישור לא פעל, העתיקו את הכתובת הבאה לדפדפן שלכם:
            <br><code style="background: #f5f5f5; padding: 2px 6px; border-radius: 3px;">${formLink}</code>
          </p>
          
          <p style="font-size: 14px; text-align: right; color: #1e40af; margin-top: 20px;">
            בברכה,<br>
            צוות ${schoolName || 'בית הספר'}
          </p>
        </div>
      </div>
    `;

    // Send email using Base44's built-in Core integration
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: parentEmail,
      subject: `הזמנה למילוי טופס רישום - ${schoolName || 'בית הספר'}`,
      body: emailHtml
    });

    // Save invitation record
    await base44.asServiceRole.entities.InvitationHistory.create({
      schoolId,
      parentEmail,
      contactType: 'email',
      studentName: studentName || '',
      sentAt: new Date().toISOString(),
      status: 'sent'
    });

    return Response.json({ 
      success: true, 
      message: 'Email sent successfully'
    });

  } catch (error) {
    console.error('Error in sendInvitationEmail:', error);
    
    // Try to save failed invitation record
    try {
      await base44.asServiceRole.entities.InvitationHistory.create({
        schoolId: body.schoolId,
        parentEmail: body.parentEmail,
        contactType: 'email',
        studentName: body.studentName || '',
        sentAt: new Date().toISOString(),
        status: 'failed',
        errorMessage: error.message
      });
    } catch (e) {
      console.error('Failed to save error record:', e);
    }

    return Response.json({ error: error.message }, { status: 500 });
  }
});