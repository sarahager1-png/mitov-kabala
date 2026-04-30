import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    console.log('=== sendFormLinkToParent started ===');
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    console.log('User authenticated:', user?.email);
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
      console.log('Request body:', body);
      const { parentEmail, parentName, schoolName, schoolId, appUrl } = body;

      if (!parentEmail) {
        return Response.json({ error: 'Missing parentEmail', received: body }, { status: 400 });
      }

      if (!appUrl) {
        return Response.json({ error: 'APP_URL not provided' }, { status: 400 });
      }

      // Remove trailing slash if exists
      const cleanAppUrl = appUrl.endsWith('/') ? appUrl.slice(0, -1) : appUrl;



    const formLink = `${cleanAppUrl}/#/ApplicationForm${schoolId ? `?ref=${schoolId}` : ''}`;
    const teacherReportLink = `${cleanAppUrl}/#/TeacherReportPublic`;
    const schoolDisplayName = schoolName || 'בית הספר';

    console.log('Generated formLink:', formLink);
    console.log('Generated teacherReportLink:', teacherReportLink);
    
    // Fetch school to get bylaws URL
    let bylawsUrl = null;
    if (schoolId) {
      try {
        const school = await base44.asServiceRole.entities.School.get(schoolId);
        if (school?.bylawsFileUrl) {
          bylawsUrl = school.bylawsFileUrl;
        }
      } catch (error) {
        console.error('Error fetching school:', error);
      }
    }

    const emailBody = `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(to bottom, #f0f9ff, #e0f2fe); padding: 40px 20px;">
        <div style="background: white; border-radius: 20px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1e3a8a; font-size: 28px; margin-bottom: 10px;">🎓 קישור לטופס רישום</h1>
            <p style="color: #64748b; font-size: 16px;">שלום ${parentName || 'הורה יקר/ה'},</p>
          </div>

          <div style="background: linear-gradient(to right, #dbeafe, #e0e7ff); border-right: 4px solid #3b82f6; padding: 20px; border-radius: 10px; margin-bottom: 30px;">
            <p style="color: #1e40af; margin: 0; font-size: 15px; line-height: 1.6;">
              <strong>הזמנה לתהליך הרישום לבית הספר ${schoolDisplayName}</strong><br/>
              נא למלא את טופס הרישום באמצעות הקישור למטה:
            </p>
          </div>

          <div style="background: #dbeafe; border: 3px solid #3b82f6; border-radius: 15px; padding: 25px; margin: 20px 0;">
            <h2 style="color: #1e40af; font-size: 20px; margin: 0 0 15px 0; text-align: center;">מילוי טופס הרישום</h2>
            <div style="text-align: center;">
              <a href="${formLink}" style="display: inline-block; background: linear-gradient(to right, #1e3a8a, #3b82f6); color: white; padding: 18px 50px; border-radius: 12px; text-decoration: none; font-size: 18px; font-weight: bold; box-shadow: 0 6px 15px rgba(59,130,246,0.4);">
                📝 לחצו כאן למילוי טופס הרישום
              </a>
              <p style="color: #64748b; font-size: 14px; margin-top: 15px;">או העתיקו את הקישור הזה:</p>
              <p style="color: #1e40af; font-size: 12px; word-break: break-all; background: #f1f5f9; padding: 10px; border-radius: 8px;">${formLink}</p>
            </div>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <h3 style="color: #64748b; font-size: 16px; margin-bottom: 15px;">מסמכים נוספים:</h3>
            ${bylawsUrl ? `<a href="${bylawsUrl}" style="display: inline-block; background: linear-gradient(to right, #f59e0b, #f97316); color: white; padding: 12px 30px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: bold; box-shadow: 0 4px 10px rgba(245,158,11,0.3); margin: 5px;">
              📄 תקנון המוסד
            </a>` : ''}
          </div>

          <div style="margin-bottom: 30px;">
            <h3 style="color: #1e3a8a; font-size: 16px; margin-bottom: 15px;">מסמכים נדרשים להעלאה:</h3>
            <ul style="color: #475569; font-size: 14px; line-height: 1.8; padding-right: 20px;">
              <li>תמונת התלמידה</li>
              <li>תעודת מחצית א'</li>
              <li>תעודת זהות של הורה</li>
              <li>דוח מחנכת ממולא</li>
            </ul>
          </div>

          <div style="background: #fef3c7; border: 2px solid #fbbf24; border-radius: 10px; padding: 15px; margin-bottom: 30px;">
            <p style="color: #92400e; margin: 0; font-size: 13px; text-align: center;">
              💡 אנא לחצו על כל קישור בנפרד למילוי ולהעלאת המסמכים הנדרשים
            </p>
          </div>

          <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="color: #94a3b8; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} ${schoolDisplayName} - מערכת מיטוב<br/>
              במידה ויש שאלות, אנא פנו אלינו
            </p>
          </div>
        </div>
      </div>
    `;

    console.log('Attempting to send email to:', parentEmail);
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: parentEmail,
      subject: `📝 קישור לטופס רישום - ${schoolDisplayName}`,
      body: emailBody
    });
    
    console.log('✅ Email sent successfully to:', parentEmail);
    return Response.json({ success: true, formLink, message: 'Email sent successfully' });
  } catch (error) {
    console.error('❌ Error in sendFormLinkToParent:', error);
    console.error('Error stack:', error.stack);
    return Response.json({ 
      error: error.message, 
      details: error.stack,
      parentEmail: req.body?.parentEmail 
    }, { status: 500 });
  }
});