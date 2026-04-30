import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { studentName, studentEmail, parentName, interviewDate, schoolName } = await req.json();

    if (!studentName || !studentEmail || !interviewDate) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const date = new Date(interviewDate);
    const formattedDate = date.toLocaleDateString('he-IL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const formattedTime = date.toLocaleTimeString('he-IL', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const emailBody = `
      <div style="font-family: Arial, sans-serif; direction: rtl; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
        <div style="background: linear-gradient(135deg, #1e3a8a 0%, #3730a3 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">נקבע מועד ראיון!</h1>
        </div>
        
        <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
          <p style="font-size: 16px; color: #334155; margin-bottom: 20px;">
            שלום ${parentName || 'הורה יקר/ה'},
          </p>
          
          <p style="font-size: 16px; color: #334155; margin-bottom: 25px;">
            שמחים לעדכן כי נקבע מועד ראיון עבור <strong>${studentName}</strong> ב${schoolName}.
          </p>

          <div style="background: #f1f5f9; padding: 20px; border-radius: 10px; border-right: 4px solid #1e3a8a; margin-bottom: 25px;">
            <h2 style="color: #1e3a8a; font-size: 20px; margin: 0 0 15px 0;">פרטי הראיון:</h2>
            <div style="margin-bottom: 10px;">
              <strong style="color: #475569;">📅 תאריך:</strong>
              <span style="color: #1e3a8a; font-size: 18px; font-weight: bold; margin-right: 10px;">${formattedDate}</span>
            </div>
            <div>
              <strong style="color: #475569;">🕐 שעה:</strong>
              <span style="color: #1e3a8a; font-size: 18px; font-weight: bold; margin-right: 10px;">${formattedTime}</span>
            </div>
          </div>

          <div style="background: #fef3c7; padding: 15px; border-radius: 10px; margin-bottom: 25px;">
            <p style="margin: 0; color: #92400e; font-size: 14px;">
              <strong>💡 לתשומת לבכם:</strong><br>
              • אנא הגיעו 10 דקות לפני המועד<br>
              • הביאו אתכם תעודת זהות<br>
              • הראיון יימשך כ-30-45 דקות
            </p>
          </div>

          <p style="font-size: 14px; color: #64748b; margin-bottom: 25px;">
            במידה ואינכם יכולים להגיע במועד זה, אנא צרו קשר בהקדם.
          </p>

          <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="color: #1e3a8a; font-weight: bold; margin: 0;">בהצלחה!</p>
            <p style="color: #64748b; font-size: 14px; margin: 5px 0 0 0;">${schoolName}</p>
          </div>
        </div>
      </div>
    `;

    await base44.integrations.Core.SendEmail({
      to: studentEmail,
      subject: `נקבע מועד ראיון - ${schoolName}`,
      body: emailBody,
      from_name: schoolName
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});