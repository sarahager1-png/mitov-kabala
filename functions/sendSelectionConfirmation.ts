import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { studentEmail, studentName, selectedFriends } = await req.json();

    if (!studentEmail || !studentName || !selectedFriends) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Format friends list
    const friendsList = selectedFriends.map((friend, index) => 
      `${index + 1}. ${friend}`
    ).join('\n');

    // Send confirmation email
    await base44.integrations.Core.SendEmail({
      to: studentEmail,
      subject: `✅ בחירתך נקלטה בהצלחה!`,
      body: `
שלום ${studentName},

תודה על בחירתך! ✨

הבחירה שלך נקלטה בהצלחה במערכת. הנה סיכום החברות שבחרת:

${friendsList}

אנחנו נעבוד על כך שתהיו באותה כיתה ככל שאפשר! 💪

אם יש שינוי או שאלה, את מוזמנת לפנות אלינו בכל עת.

בברכה והצלחה!
צוות בית הספר
      `
    });

    return Response.json({ 
      success: true, 
      message: 'Confirmation email sent successfully' 
    });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});