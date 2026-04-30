import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { schoolId, filters } = await req.json();
    
    if (!schoolId) {
      return Response.json({ error: 'schoolId is required' }, { status: 400 });
    }

    // Fetch registrations
    const query = { schoolId };
    if (filters?.decision) {
      query.decision = filters.decision;
    }
    if (filters?.applicationStage) {
      query.applicationStage = filters.applicationStage;
    }

    const registrations = await base44.asServiceRole.entities.Registration.filter(query, '-created_date');

    // Create CSV content in Hebrew (Ministry of Education format)
    const headers = [
      'שם התלמידה',
      'מספר תעודה',
      'תאריך לידה',
      'טלפון הורה',
      'שם בי״ס קודם',
      'ציון סופי',
      'החלטה',
      'שלב הקבלה',
      'תאריך רישום'
    ];

    const rows = registrations.map(reg => [
      reg.studentName || '',
      reg.studentId || '',
      reg.studentBirthDate || '',
      reg.parentPhone || '',
      reg.prevSchool || '',
      reg.totalScore || 0,
      reg.decision || 'בטיפול',
      reg.applicationStage || '',
      new Date(reg.created_date).toLocaleDateString('he-IL')
    ]);

    // Build CSV content
    let csvContent = '\uFEFF'; // BOM for proper Hebrew encoding
    csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
    csvContent += rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');

    // Return as file
    return new Response(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="matzevet_${new Date().toISOString().split('T')[0]}.csv"`
      }
    });
  } catch (error) {
    console.error('Error exporting students list:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});