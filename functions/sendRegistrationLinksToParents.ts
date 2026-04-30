import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { parentEmail, parentName, studentName, schoolName, schoolId } = await req.json();

    if (!parentEmail || !schoolName) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    const appUrl = Deno.env.get('APP_URL');
    if (!appUrl) {
      return Response.json({ error: 'APP_URL not configured' }, { status: 500 });
    }

    const baseUrl = appUrl.endsWith('/') ? appUrl.slice(0, -1) : appUrl;
    const formLink = `${baseUrl}/#/ApplicationForm?ref=${schoolId || ''}`;
    
    // Fetch school to get bylaws and teacher report template URLs
    let bylawsUrl = null;
    let teacherReportLink = null;
    if (schoolId) {
      try {
        const schools = await base44.asServiceRole.entities.School.filter({ id: schoolId });
        if (schools.length > 0) {
          bylawsUrl = schools[0].bylawsFileUrl;
          teacherReportLink = schools[0].teacherReportTemplateUrl;
        }
      } catch (error) {
        console.error('Error fetching school:', error);
      }
    }

    const emailBody = `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(to bottom, #f0f9ff, #e0f2fe); padding: 40px 20px;">
        <div style="background: white; border-radius: 20px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1e3a8a; font-size: 28px; margin-bottom: 10px;">🎓 קישורים לתהליך הרישום</h1>
            <p style="color: #64748b; font-size: 16px;">שלום${parentName ? ' ' + parentName : ''},</p>
          </div>
          
          <div style="background: linear-gradient(to right, #dbeafe, #e0e7ff); border-right: 4px solid #3b82f6; padding: 20px; border-radius: 10px; margin-bottom: 30px;">
            <p style="color: #1e40af; margin: 0; font-size: 15px; line-height: 1.6;">
              <strong>הזמנה לתהליך הרישום ל${schoolName}</strong><br/>
              בעניין ${studentName}<br/>
              להלן הקישורים החשובים לתהליך הרישום:
            </p>
          </div>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${formLink}" style="display: inline-block; background: linear-gradient(to right, #1e3a8a, #3b82f6); color: white; padding: 15px 40px; border-radius: 10px; text-decoration: none; font-size: 16px; font-weight: bold; box-shadow: 0 4px 10px rgba(59,130,246,0.3); margin: 10px 0;">
              📝 טופס רישום למוסד
            </a>
            <br/>
            <a href="${teacherReportLink}" style="display: inline-block; background: linear-gradient(to right, #6366f1, #8b5cf6); color: white; padding: 15px 40px; border-radius: 10px; text-decoration: none; font-size: 16px; font-weight: bold; box-shadow: 0 4px 10px rgba(99,102,241,0.3); margin: 10px 0;">
              👩‍🏫 דוח מחנכת למילוי
            </a>
            ${bylawsUrl ? `<br/><a href="${bylawsUrl}" style="display: inline-block; background: linear-gradient(to right, #f59e0b, #f97316); color: white; padding: 15px 40px; border-radius: 10px; text-decoration: none; font-size: 16px; font-weight: bold; box-shadow: 0 4px 10px rgba(245,158,11,0.3); margin: 10px 0;">
              📄 תקנון המוסד
            </a>` : ''}
          </div>

          <div style="margin-bottom: 30px;">
            <h3 style="color: #1e3a8a; font-size: 16px; margin-bottom: 15px;">מסמכים נדרשים להעלאה:</h3>
            <ul style="color: #475569; font-size: 14px; line-height: 1.8; padding-right: 20px;">
              <li>תמונת התלמידה</li>
              <li>תעודת מחצית א'</li>
              <li>צילום ת.ז. של הורה</li>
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
              © ${new Date().getFullYear()} ${schoolName} - מערכת מיטוב<br/>
              במידה ויש שאלות, אנא פנו אלינו
            </p>
          </div>
        </div>
      </div>
    `;

    // Send email to parent
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: parentEmail,
      subject: `📝 קישורים לתהליך רישום ${studentName} - ${schoolName}`,
      body: emailBody
    });

    // Generate WhatsApp link
    const waText = `🎓 קישורים לתהליך רישום ${studentName} ל${schoolName}%0A%0A📝 טופס רישום: ${formLink}%0A👩‍🏫 דוח מחנכת: ${teacherReportLink}${bylawsUrl ? '%0A📄 תקנון המוסד: ' + bylawsUrl : ''}`;
    const waLink = `https://wa.me/?text=${waText}`;

    return Response.json({ 
      success: true, 
      formLink,
      teacherReportLink,
      bylawsUrl,
      waLink
    });
  } catch (error) {
    console.error('Error sending registration links:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});