import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { registrationId, emailType } = await req.json();

        // Get registration details
        const registration = await base44.asServiceRole.entities.Registration.get(registrationId);
        
        if (!registration.studentEmail) {
            return Response.json({ 
                success: false, 
                error: 'אין כתובת מייל למועמדת' 
            }, { status: 400 });
        }

        // Get active template for this email type
        const templates = await base44.asServiceRole.entities.EmailTemplate.filter({
            type: emailType,
            isActive: true
        });

        if (templates.length === 0) {
            return Response.json({ 
                success: false, 
                error: 'לא נמצאה תבנית פעילה' 
            }, { status: 400 });
        }

        const template = templates[0];

        // Replace variables in template
        let subject = template.subject
            .replace(/{{studentName}}/g, registration.studentName || '')
            .replace(/{{schoolName}}/g, registration.schoolName || '')
            .replace(/{{totalScore}}/g, registration.totalScore || '');

        let body = template.body
            .replace(/{{studentName}}/g, registration.studentName || '')
            .replace(/{{schoolName}}/g, registration.schoolName || '')
            .replace(/{{totalScore}}/g, registration.totalScore || '');

        // Send email
        await base44.asServiceRole.integrations.Core.SendEmail({
            from_name: registration.schoolName || 'מערכת הקבלה',
            to: registration.studentEmail,
            subject: subject,
            body: body
        });

        // Update registration to mark email as sent
        const emailsSent = registration.emailsSent || {};
        if (emailType === 'confirmation') {
            emailsSent.confirmation = true;
        } else {
            emailsSent.decision = true;
        }

        await base44.asServiceRole.entities.Registration.update(registrationId, {
            emailsSent: emailsSent
        });

        return Response.json({ 
            success: true, 
            message: 'מייל נשלח בהצלחה' 
        });

    } catch (error) {
        console.error('Error sending email:', error);
        return Response.json({ 
            success: false, 
            error: error.message 
        }, { status: 500 });
    }
});