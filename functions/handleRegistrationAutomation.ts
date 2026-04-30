import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const payload = await req.json();
        
        const { event, data, old_data } = payload;
        
        // Only process if there's an email
        if (!data?.studentEmail) {
            return Response.json({ 
                success: true, 
                message: 'No email provided, skipping automation' 
            });
        }

        const registrationId = event.entity_id;

        // On create: send confirmation email
        if (event.type === 'create') {
            const emailsSent = data.emailsSent || {};
            
            if (!emailsSent.confirmation) {
                await base44.asServiceRole.functions.invoke('sendAdmissionEmail', {
                    registrationId: registrationId,
                    emailType: 'confirmation'
                });
            }
        }

        // On update: check if decision changed
        if (event.type === 'update') {
            const oldDecision = old_data?.decision;
            const newDecision = data?.decision;
            
            // If decision changed and is not "בטיפול"
            if (oldDecision !== newDecision && newDecision && newDecision !== 'בטיפול') {
                const emailsSent = data.emailsSent || {};
                
                if (!emailsSent.decision) {
                    let emailType;
                    
                    switch (newDecision) {
                        case 'התקבלה':
                            emailType = 'accepted';
                            break;
                        case 'על תנאי':
                            emailType = 'conditional';
                            break;
                        case 'נדחתה':
                            emailType = 'rejected';
                            break;
                        default:
                            return Response.json({ success: true, message: 'No email needed' });
                    }
                    
                    await base44.asServiceRole.functions.invoke('sendAdmissionEmail', {
                        registrationId: registrationId,
                        emailType: emailType
                    });
                }
            }
        }

        return Response.json({ 
            success: true, 
            message: 'Automation completed successfully' 
        });

    } catch (error) {
        console.error('Automation error:', error);
        return Response.json({ 
            success: false, 
            error: error.message 
        }, { status: 500 });
    }
});