import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const {
      studentName, studentEmail, fatherName, motherName, schoolName, schoolId, prevSchool,
      studentBirthDate, studentBirthDateHebrew, studentPhone, studentPhoneType,
      fatherPhone, fatherWhatsapp, fatherOccupation,
      motherPhone, motherWhatsapp, motherOccupation,
      addressCity, addressStreet, addressNumber,
      communityStream, communityStreamOther, rabbi,
      chabadConnection, chabadParticipation, registrationReason
    } = await req.json();

    if (!studentName || !studentEmail || !schoolName) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get school details for bylaws and teacher report form
    let bylawsLink = '';
    let teacherFormLink = '';
    
    if (schoolId) {
      const schools = await base44.asServiceRole.entities.School.filter({ id: schoolId });
      const school = schools[0];
      if (school?.bylawsFileUrl) {
        bylawsLink = school.bylawsFileUrl;
      }
    }

    // Create teacher report form link
    const appUrl = Deno.env.get('APP_URL') || 'https://your-app-url.com';
    teacherFormLink = `${appUrl}/#/TeacherReportPublic?student=${encodeURIComponent(studentName)}&email=${encodeURIComponent(studentEmail)}&school=${encodeURIComponent(schoolName)}&prevSchool=${encodeURIComponent(prevSchool || '')}`;

    const parentNames = [fatherName, motherName].filter(Boolean).join(' ו');

    const phoneTypeMap: Record<string, string> = { smart: 'חכם', half_touch: 'חצי טאצ\'', simple: 'פשוט' };
    const streamMap: Record<string, string> = { chabad: 'חב"ד', haredi: 'חרדי', national_religious: 'דתי לאומי', religious: 'דתי', other: communityStreamOther || 'אחר' };
    const connectionMap: Record<string, string> = { very_much: 'במידה רבה מאוד', much: 'במידה רבה', little: 'במידה מועטה', none: 'אין קשר', other: 'אחר' };
    const participationMap: Record<string, string> = { usually_yes: 'בד"כ כן', sometimes: 'לפעמים', usually_not: 'בדרך כלל לא', never: 'בכלל לא', other: 'אחר' };

    const row = (label: string, value: string) => value ? `
      <tr>
        <td style="padding:8px 12px;font-weight:bold;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;width:40%">${label}</td>
        <td style="padding:8px 12px;color:#1e293b;border:1px solid #e2e8f0">${value}</td>
      </tr>` : '';

    const emailBody = `
      <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(to bottom, #f0f9ff, #e0f2fe); padding: 40px 20px;">
        <div style="background: white; border-radius: 20px; padding: 40px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <p style="color: #1e3a8a; font-size: 14px; font-weight: bold; margin-bottom: 10px;">ב"ה</p>
            <h1 style="color: #1e3a8a; font-size: 28px; margin-bottom: 10px;">✨ הפנייה שלך התקבלה!</h1>
            <p style="color: #64748b; font-size: 16px;">שלום${parentNames ? ' ' + parentNames : ''},</p>
          </div>

          <div style="background: linear-gradient(to right, #dbeafe, #e0e7ff); border-right: 4px solid #3b82f6; padding: 20px; border-radius: 10px; margin-bottom: 30px;">
            <p style="color: #1e40af; margin: 0; font-size: 15px; line-height: 1.6;">
              <strong>תודה על פנייתך ל${schoolName}!</strong><br/>
              קיבלנו את בקשתך להקבלה ואנו שמחים על העניין שלך להצטרף אלינו.
            </p>
          </div>

          <!-- פרטי התלמידה -->
          <div style="margin-bottom:24px;">
            <h3 style="color:#1e3a8a;margin:0 0 10px 0;font-size:15px;border-bottom:2px solid #dbeafe;padding-bottom:6px;">📋 פרטי התלמידה</h3>
            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              ${row('שם', studentName)}
              ${row('ת.ז.', '')}
              ${studentBirthDate ? row('תאריך לידה', studentBirthDate) : ''}
              ${studentBirthDateHebrew ? row('תאריך לידה עברי', studentBirthDateHebrew) : ''}
              ${studentPhone ? row('נייד', studentPhone + (studentPhoneType ? ` (${phoneTypeMap[studentPhoneType] || studentPhoneType})` : '')) : ''}
              ${row('מוסד קודם', prevSchool || '')}
            </table>
          </div>

          <!-- פרטי הורים -->
          <div style="margin-bottom:24px;">
            <h3 style="color:#1e3a8a;margin:0 0 10px 0;font-size:15px;border-bottom:2px solid #dbeafe;padding-bottom:6px;">👨‍👩‍👧 פרטי הורים</h3>
            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              ${row('שם האב', fatherName || '')}
              ${fatherPhone ? row('נייד אב', fatherPhone + (fatherWhatsapp ? ' 📱 ווצאפ' : '')) : ''}
              ${row('עיסוק האב', fatherOccupation || '')}
              ${row('שם האם', motherName || '')}
              ${motherPhone ? row('נייד אם', motherPhone + (motherWhatsapp ? ' 📱 ווצאפ' : '')) : ''}
              ${row('עיסוק האם', motherOccupation || '')}
              ${(addressCity || addressStreet) ? row('כתובת', [addressStreet, addressNumber, addressCity].filter(Boolean).join(' ')) : ''}
            </table>
          </div>

          <!-- פרטים כלליים -->
          ${(communityStream || rabbi || chabadConnection) ? `
          <div style="margin-bottom:24px;">
            <h3 style="color:#1e3a8a;margin:0 0 10px 0;font-size:15px;border-bottom:2px solid #dbeafe;padding-bottom:6px;">🏠 פרטים כלליים</h3>
            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              ${communityStream ? row('זרם', streamMap[communityStream] || communityStream) : ''}
              ${rabbi ? row('הרב', rabbi) : ''}
              ${chabadConnection ? row('קשר לחב"ד', connectionMap[chabadConnection] || chabadConnection) : ''}
              ${chabadParticipation ? row('השתתפות', participationMap[chabadParticipation] || chabadParticipation) : ''}
              ${registrationReason ? row('סיבת הרישום', registrationReason) : ''}
            </table>
          </div>
          ` : ''}

          <div style="background: linear-gradient(to right, #dcfce7, #d1fae5); border-right: 4px solid #10b981; padding: 20px; border-radius: 10px; margin-bottom: 30px;">
            <p style="color: #065f46; margin: 0 0 10px 0; font-size: 16px; font-weight: bold;">
              📅 השלב הבא
            </p>
            <p style="color: #047857; margin: 0; font-size: 14px; line-height: 1.6;">
              תקבלו מייל לתאום ראיון בהקדם.
            </p>
          </div>

          ${bylawsLink ? `
          <div style="background: linear-gradient(to right, #e0e7ff, #ddd6fe); border-right: 4px solid #7c3aed; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
            <p style="color: #5b21b6; margin: 0 0 10px 0; font-size: 16px; font-weight: bold;">
              📋 תקנון בית הספר
            </p>
            <p style="color: #6d28d9; margin: 0 0 15px 0; font-size: 14px;">
              נא לעיין בתקנון המוסד לפני הראיון
            </p>
            <a href="${bylawsLink}" target="_blank" style="display: inline-block; background: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">
              📄 צפייה בתקנון
            </a>
          </div>
          ` : ''}

          ${prevSchool ? `
          <div style="background: linear-gradient(to right, #fef3c7, #fde68a); border-right: 4px solid #f59e0b; padding: 20px; border-radius: 10px; margin-bottom: 30px;">
            <p style="color: #92400e; margin: 0 0 10px 0; font-size: 16px; font-weight: bold;">
              👩‍🏫 דוח מחנכת
            </p>
            <p style="color: #b45309; margin: 0 0 15px 0; font-size: 14px;">
              נא להעביר קישור זה למחנכת בבית הספר הקודם (${prevSchool}) למילוי דוח
            </p>
            <a href="${teacherFormLink}" target="_blank" style="display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 14px;">
              📝 טופס דוח מחנכת
            </a>
          </div>
          ` : ''}

          <div style="background: #fef3c7; border: 2px solid #fbbf24; border-radius: 10px; padding: 15px; margin-bottom: 30px;">
            <p style="color: #92400e; margin: 0; font-size: 13px; text-align: center;">
              💡 <strong>טיפ:</strong> אם לא קיבלת מייל זה, בדקי את תיבת הספאם
            </p>
          </div>

          <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e2e8f0;">
            <p style="color: #94a3b8; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} ${schoolName} - מערכת הקבלות<br/>
              מייל זה נשלח אוטומטית, אין צורך להשיב
            </p>
          </div>
        </div>
      </div>
    `;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: studentEmail,
      subject: `✅ אישור קבלת פנייה - ${schoolName}`,
      body: emailBody
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('Error sending confirmation email:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});