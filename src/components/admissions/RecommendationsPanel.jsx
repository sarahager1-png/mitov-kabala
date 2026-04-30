import React, { useState, useEffect } from 'react';
import { Star, AlertCircle, Sparkles, Loader2, CheckCircle } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function RecommendationsPanel({ grades, suitability, bonuses, totalScore, passThreshold, certificateFiles = [], schoolId }) {
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch school with resources
  const { data: school } = useQuery({
    queryKey: ['school', schoolId],
    queryFn: async () => {
      if (!schoolId) return null;
      return await base44.entities.School.get(schoolId);
    },
    enabled: !!schoolId
  });

  // Generate AI recommendations when data changes
  useEffect(() => {
    const generateAIRecommendations = async () => {
      if (!grades || !suitability || totalScore === 0) return;
      
      setIsLoading(true);
      try {
        const hasFiles = certificateFiles && certificateFiles.length > 0;
        
        const response = await base44.integrations.Core.InvokeLLM({
          prompt: `את מנהלת בית ספר חסידי לבנות (כיתות ז'-י"ב) המעריכה תלמידה חדשה לקראת שנת הלימודים הקרובה. 
עלייך לנתח את הנתונים ולהציע תוכנית התאמה אישית קונקרטית ומעשית.

${hasFiles ? '**⚠️ חשוב: צורפו מסמכים (תעודות, מבחנים, דוחות) - נא לנתח אותם בקפידה ולשלב ממצאים ספציפיים מהם בהמלצותייך.**' : ''}

**פרופיל התלמידה:**
- ציונים אקדמיים: חסידות ${grades.chassidut}, אנגלית ${grades.english}, מתמטיקה ${grades.math}, הבעה ${grades.expression}
- רוחניות ומצוינות ערכית: ${suitability.spiritual}/20
- התנהגות והתנהלות: ${suitability.behavior}/20
- קבלת תקנון והתחייבות: ${suitability.bylaws}/20
- יכולות חברתיות: ${suitability.social}/8
- תפקוד אקדמי כללי: ${suitability.academicFunc}/8
- רקע משפחתי: ${suitability.background}/4
- חוגים והעשרה: ${suitability.extra}/4
- מבחן קבלה: ${suitability.test}/7
- בוגרת חב"ד: ${bonuses.chabad ? 'כן' : 'לא'}
- תושבת עיר: ${bonuses.city ? 'כן' : 'לא'}
- ארגון חסידי: ${bonuses.chassidicOrg ? 'כן' : 'לא'}
- ציון כולל: ${totalScore}/100

**משאבים זמינים בבית הספר:**
${school?.resources ? `
• תמיכה לימודית: ${Object.entries(school.resources.academicSupport || {})
  .filter(([k,v]) => v)
  .map(([k]) => {
    const names = {
      smallGroups: 'קבוצות הקבצה קטנות',
      privateLessons: 'שיעורים פרטיים',
      tutoring: 'שיפור והעשרה',
      specialEd: 'חינוך מיוחד'
    };
    return names[k];
  })
  .join(', ') || 'אין משאבים זמינים'}
• חונכות: ${Object.entries(school.resources.mentoringPrograms || {})
  .filter(([k,v]) => v)
  .map(([k]) => {
    const names = {
      personalMentor: 'חונכת אישית',
      peerMentoring: 'חונכות בין גילאית',
      behaviorSupport: 'ליווי התנהגותי'
    };
    return names[k];
  })
  .join(', ') || 'אין משאבים זמינים'}
• חוגים: ${Object.entries(school.resources.extracurriculars || {})
  .filter(([k,v]) => v)
  .map(([k]) => {
    const names = {
      arts: 'אומנות ויצירה',
      sports: 'ספורט ותנועה',
      music: 'מוזיקה',
      science: 'מדע והתנסות'
    };
    return names[k];
  })
  .join(', ') || 'אין משאבים זמינים'}
• תמיכה רוחנית: ${Object.entries(school.resources.spiritualSupport || {})
  .filter(([k,v]) => v)
  .map(([k]) => {
    const names = {
      spiritualGuidance: 'הדרכה רוחנית',
      chassidutClasses: 'שיעורי חסידות',
      shabbatonPrograms: 'שבתונים'
    };
    return names[k];
  })
  .join(', ') || 'אין משאבים זמינים'}
• תמיכה חברתית-רגשית: ${Object.entries(school.resources.socialSupport || {})
  .filter(([k,v]) => v)
  .map(([k]) => {
    const names = {
      counselor: 'יועצת חינוכית',
      socialSkillsGroups: 'קבוצות מיומנויות חברתיות',
      emotionalSupport: 'תמיכה רגשית'
    };
    return names[k];
  })
  .join(', ') || 'אין משאבים זמינים'}
${school.resources.notes ? `• הערות: ${school.resources.notes}` : ''}
` : '⚠️ משאבים לא הוגדרו עדיין בבית הספר - אסור להמליץ על משאבים שלא קיימים!'}

**הנחיות לניתוח:**
${hasFiles ? '• **נתחי בעומק את המסמכים המצורפים** - חפשי מידע על התנהגות, ציונים קודמים, הערות מורים, נתוני קשב, וכל פרט רלוונטי אחר.\n' : ''}• התמקדי בפערים הספציפיים ובנקודות החוזק המובהקות.
• התאימי את ההמלצות לאופי של בית ספר חסידי (שבת, תפילה, ערכים, צניעות, חסד).
• הצעי פתרונות הניתנים ליישום מיידי בשנת הלימודים הקרובה.

**⚠️ חובה מוחלטת - המלצות מבוססות משאבים בלבד:**
• **רק המשאבים הזמינים בבית הספר** - כל המלצה חייבת להתבסס על משאב מוגדר מהרשימה למעלה
• אם המלצה דורשת משאב שאינו זמין - **אסור להמליץ עליה** - במקום זה כתוב "⚠️ חסר במוסד - יש להוסיף [שם המשאב] כדי לתת מענה"
• לדוגמה: אם אין "חוג אומנות" ברשימה - אסור להמליץ על חוג ציור
• התמקדי בהמלצות שמשלבות משאבים **שבאמת קיימים** בבית הספר

**דרוש מכלל:** הצגי 4-6 המלצות **מעשיות ומדויקות** בלבד, בחלוקה הבאה:

**1. חוגי העשרה קונקרטיים:**
   - שמות חוגים ספציפיים (דוגמאות: "חוג ציור ואומנות עם מרב כהן", "חוג רובוטיקה ומדעים", "חוג שירה ומוזיקה", "חוג עיתונאות בית ספרית", "חוג מנהיגות ומשא-ומתן")
   - ציין תדירות מומלצת: "פעמיים בשבוע", "אחת לשבוע", וכו'

**2. שיבוצים לימודיים מדויקים:**
   - ציין רמת הקבצה ספציפית: "קבוצת חיזוק במתמטיקה - 3 מפגשים שבועיים", "רמה מתקדמת באנגלית", "תגבור אישי בחסידות"
   - כולל מספר מפגשים וסוג הליווי הנדרש

**3. ליווי אישי ספציפי:**
   - מי בדיוק: "חונכת אישית מהצוות החינוכי", "מפגש שבועי עם היועצת החינוכית", "שיחה חודשית עם המחנכת", "ליווי מורה למקצוע X"
   - תדירות מפורשת ומטרות ברורות

**4. תפקידי אחריות ומנהיגות:**
   - תפקידים קונקרטיים: "ממונה על ארגון טקסי שבת", "רכזת פרויקט חסד כיתתי", "מובילה בצוות העיתון הבית ספרי", "נציגת הכיתה במועצת התלמידות"

**5. פעילויות ערכיות וחברתיות:**
   - פרויקטים ממשיים: "פרויקט חסד - ביקורי קשישים פעם בשבועיים", "הובלת מעגל בוקר עם סיפורי צדיקים", "השתתפות בצוות מארגנות אירועי שבת ומועדים"

${hasFiles ? '**6. ממצאים מהמסמכים והמלצות נגזרות:**\n   - ציטוט קצר וספציפי ממה שמצאת במסמכים\n   - המלצה ישירה הנגזרת ממנו\n\n' : ''}**⚠️ אסור:**
- המלצות כלליות כמו "להשתתף בפעילויות" או "לשפר ציונים"
- המלצות לא ממוקדות זמן (חייבת לציין תדירות)
- המלצות ללא שם פעילות/חוג/תפקיד ספציפי

**✅ חובה:**
- שמות מדויקים (חוגים, תפקידים, פרויקטים)
- תדירות ברורה (כמה פעמים בשבוע/חודש)
- אחראי/גורם מלווה מוגדר
- יעד מדיד (לדוגמה: "שיפור ציון במתמטיקה ל-75+")

ענה בעברית, תמציתי וישים מיד.`,
          file_urls: hasFiles ? certificateFiles : undefined,
          response_json_schema: {
            type: "object",
            properties: {
              strengths: {
                type: "array",
                items: { type: "string" },
                description: "נקודות חוזק עיקריות"
              },
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    description: { type: "string" },
                    category: { 
                      type: "string",
                      enum: ["academic", "social", "leadership", "enrichment", "support"]
                    }
                  }
                }
              }
            }
          }
        });

        setAiRecommendations(response);
      } catch (error) {
        console.error('Error generating AI recommendations:', error);
      } finally {
        setIsLoading(false);
      }
    };

    generateAIRecommendations();
  }, [grades.chassidut, grades.english, grades.math, grades.expression, 
      suitability.spiritual, suitability.behavior, suitability.bylaws, 
      suitability.social, suitability.academicFunc, suitability.background,
      suitability.extra, suitability.test, bonuses.chabad, bonuses.city, totalScore,
      JSON.stringify(certificateFiles), schoolId, JSON.stringify(school?.resources)]);

  const getRecommendations = () => {
    const items = [];

    // CRITICAL RULES - Check first
    const hasSpiritualIssue = suitability.spiritual <= 10;
    const hasBehaviorIssue = suitability.behavior <= 10;
    const hasBylawsIssue = suitability.bylaws <= 10;
    const hasCriticalIssue = hasSpiritualIssue || hasBehaviorIssue || hasBylawsIssue;
    
    // Moderate issues - for conditional acceptance
    const hasSpiritualModerate = suitability.spiritual < 15;
    const hasBehaviorModerate = suitability.behavior < 15;
    const hasBylawsModerate = suitability.bylaws < 15;
    const criticalIssuesCount = [hasSpiritualModerate, hasBehaviorModerate, hasBylawsModerate].filter(Boolean).length;
    const hasModerateIssue = criticalIssuesCount >= 1;
    
    const isNotChabad = !bonuses.chabad;

    if (hasCriticalIssue) {
      if (isNotChabad) {
        items.push({
          excellent: false,
          title: "⚠️ כלל מוסדי - דחייה",
          content: "קושי ברוחניות/התנהגות/תקנון (10 או פחות) + לא למדה בחב\"ד = דחייה אוטומטית לפי מדיניות המוסד. יש להחליט 'נדחתה'."
        });
      } else {
        items.push({
          excellent: false,
          title: "⚠️ כלל מוסדי - על תנאי",
          content: "קושי ברוחניות/התנהגות/תקנון (10 או פחות) = נדרש בירור מעמיק. בוגרת חב\"ד - ניתן לשקול 'על תנאי' עם ליווי צמוד."
        });
      }
    } else if (hasModerateIssue) {
      items.push({
        excellent: false,
        title: "⚠️ המלצה - על תנאי",
        content: `ציון נמוך מ-15 ב${criticalIssuesCount === 1 ? 'אחד' : 'יותר מאחד'} מהמרכיבים הקריטיים (רוחניות/התנהגות/תקנון). מומלץ קבלה 'על תנאי' עם תוכנית ליווי והתערבות.`
      });
    }

    // 1. Moral Axis
    if (grades.chassidut >= 92 || suitability.spiritual >= 14) {
      items.push({
        excellent: true,
        title: "מצוינות חסידית",
        content: "תלמידה בעלת מטען רוחני עשיר. מומלץ לשלב אותה כ'שגרירה' בצוות הובלה ערכי."
      });
    } else if (grades.chassidut < 70 || suitability.spiritual < 10) {
      items.push({
        excellent: false,
        title: "חיזוק זהות",
        content: "זיהוי צורך בחיבור מעמיק לערכי המוסד. מומלץ התאמת חונכות אישית ב'חברותא'."
      });
    } else if (suitability.spiritual <= 8) {
      items.push({
        excellent: false,
        title: "רוחניות - דורש התייחסות",
        content: "ציון רוחניות 8 ומטה - דורש התייחסות. מומלץ ליווי רוחני אישי ושיבוץ בפעילויות חינוכיות מיוחדות."
      });
    } else if (grades.chassidut < 80 || suitability.spiritual < 13) {
      items.push({
        excellent: false,
        title: "זהות חסידית",
        content: "נתון לתשומת לב - מומלץ ליווי והעמקה בערכי המוסד."
      });
    }

    if (suitability.behavior <= 8) {
      items.push({
        excellent: false,
        title: "התנהגות - דורש התייחסות",
        content: "ציון התנהגות 8 ומטה - דורש התייחסות מיוחדת. מומלץ תוכנית התערבות התנהגותית עם ליווי צמוד."
      });
    } else if (suitability.behavior < 10) {
      items.push({
        excellent: false,
        title: "הנהגה חסידית",
        content: "ציון הליכות נמוך. נדרש ליווי רגשי-חינוכי לחיזוק דרך ארץ."
      });
    } else if (suitability.behavior < 13) {
      items.push({
        excellent: false,
        title: "הנהגה חסידית",
        content: "נתון לתשומת לב - מומלץ מעקב והדרכה."
      });
    }

    if (suitability.bylaws <= 8) {
      items.push({
        excellent: false,
        title: "שמירה על תקנון - דורש התייחסות",
        content: "ציון תקנון 8 ומטה - דורש התייחסות. מומלץ הדרכה אישית לגבי ערכי המוסד ותקנון בית הספר בשיתוף ההורים."
      });
    } else if (suitability.bylaws < 10) {
      items.push({
        excellent: false,
        title: "משמעת ותקנון",
        content: "קושי בעמידה בכללי המוסד. נדרשת חתימה על חוזה אישי בשיתוף ההורים."
      });
    } else if (suitability.bylaws < 13) {
      items.push({
        excellent: false,
        title: "משמעת ותקנון",
        content: "נתון לתשומת לב - מומלץ הדגשת הכללים והוויות המוסד."
      });
    }

    // 2. Pedagogical Axis
    if (grades.math >= 90) {
      items.push({
        excellent: true,
        title: "רמה מתקדמת - מתמטיקה",
        content: "יכולת ריאלית בולטת. מומלץ שיבוץ בהקבצה המצטיינת."
      });
    } else if (grades.math < 60 || suitability.test < 5) {
      items.push({
        excellent: false,
        title: "סיוע פדגוגי",
        content: "זיהוי חולשה במקצועות הריאליים. מומלץ מבחן רמה פנימי נוסף לבחינת תגבור."
      });
    } else if (grades.math < 70 || suitability.test < 7) {
      items.push({
        excellent: false,
        title: "מתמטיקה",
        content: "נתון לתשומת לב - מומלץ מעקב ותגבור במידת הצורך."
      });
    }

    if (grades.english >= 90) {
      items.push({
        excellent: true,
        title: "רמה מתקדמת - אנגלית",
        content: "שליטה גבוהה בשפה. כדאי לבחון שילוב בפרויקטי העשרה שפתיים."
      });
    } else if (grades.english < 60) {
      items.push({
        excellent: false,
        title: "חיזוק אנגלית",
        content: "פער משמעותי בשפה. מומלץ שיבוץ בקבוצת צמצום פערים בתחילת שנה."
      });
    } else if (grades.english < 70) {
      items.push({
        excellent: false,
        title: "אנגלית",
        content: "נתון לתשומת לב - מומלץ מעקב ותגבור במידת הצורך."
      });
    }

    if (grades.expression >= 95) {
      items.push({
        excellent: true,
        title: "כושר ביטוי",
        content: "יכולת ורבלית ואוריינית יוצאת דופן. פוטנציאל להובלת טקסים וכתיבה."
      });
    }

    if (suitability.academicFunc < 6) {
      items.push({
        excellent: false,
        title: "מיומנויות למידה",
        content: "קושי בהתמדה וניהול זמן. מומלץ ליווי של יועצת בנושא סדר וארגון."
      });
    } else if (suitability.academicFunc < 8) {
      items.push({
        excellent: false,
        title: "מיומנויות למידה",
        content: "נתון לתשומת לב - מומלץ מעקב והדרכה בניהול זמן."
      });
    }

    // 3. Environment/Integration
    if (suitability.social >= 9 && (suitability.behavior < 13 || suitability.bylaws < 13)) {
      items.push({
        excellent: false,
        title: "מינוף מנהיגות",
        content: "בת בעלת כוח השפעה חברתי. יש לתת לה תפקיד אחריות כדי לרתום את הכוח לחיוב."
      });
    }

    if (bonuses.chabad) {
      items.push({
        excellent: true,
        title: "גאוות יחידה",
        content: "בוגרת הרשת. יש לנצל את הניסיון הקודם שלה להטמעת ערכי חב''ד בכיתה."
      });
    }

    if (bonuses.city) {
      items.push({
        excellent: true,
        title: "קהילתיות",
        content: "תושבת העיר. פוטנציאל לחיבור קהילתי חזק ושימור קשר עם המוסד."
      });
    }

    if (totalScore < passThreshold) {
      items.push({
        excellent: false,
        title: "בירור הנהלה",
        content: `הציון (${totalScore}) נמוך מסף המעבר (${passThreshold}). נדרש דיון בוועדת חריגים.`
      });
    }

    return items;
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'leadership': return '👑';
      case 'academic': return '📚';
      case 'social': return '🤝';
      case 'enrichment': return '🌟';
      case 'support': return '💪';
      default: return '💡';
    }
  };

  const recommendations = getRecommendations();

  return (
    <div className="space-y-3">
      {/* AI Recommendations */}
      {isLoading && (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 border-2 border-purple-200">
          <div className="flex items-center gap-2 text-purple-700">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-xs font-bold">מנתח נתונים ומייצר המלצות מותאמות...</span>
          </div>
        </div>
      )}

      {aiRecommendations && !isLoading && (
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 border-2 border-purple-200 shadow-md">
          <p className="text-xs font-bold text-purple-800 mb-3 uppercase tracking-wide flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            המלצות מותאמות אישית מבינה מלאכותית
          </p>
          
          {aiRecommendations.strengths && aiRecommendations.strengths.length > 0 && (
            <div className="mb-3 bg-white/60 rounded-lg p-3">
              <p className="text-[10px] font-bold text-green-700 mb-2">✨ נקודות חוזק:</p>
              <ul className="space-y-1">
                {aiRecommendations.strengths.map((strength, idx) => (
                  <li key={idx} className="text-xs text-slate-700 flex items-start gap-2">
                    <CheckCircle className="w-3 h-3 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {aiRecommendations.recommendations?.map((rec, idx) => (
              <div key={idx} className="bg-white/80 rounded-lg p-3 hover:shadow-md transition-shadow">
                <div className="flex items-start gap-2">
                  <span className="text-lg">{getCategoryIcon(rec.category)}</span>
                  <div className="flex-grow">
                    <p className="text-xs font-bold text-slate-800 mb-1">{rec.title}</p>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{rec.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Original rule-based recommendations */}
      <div className="bg-amber-50 rounded-2xl p-5 border border-amber-100 max-h-[400px] overflow-y-auto shadow-inner">
        <h4 className="font-bold text-amber-900 mb-3 border-b border-amber-200 pb-2 text-xs italic tracking-tight underline">
          מפת תובנות ותוכנית יעדים מפורטת:
        </h4>
        <div className="space-y-2">
          {recommendations.length === 0 ? (
            <div className="text-center opacity-50 pt-4 italic text-amber-700">
              תלמידה בסטנדרט המוסד. מעקב הערכה רגיל.
            </div>
          ) : (
            recommendations.map((item, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg border-r-4 ${
                  item.excellent
                    ? 'border-r-green-500 bg-green-50/50'
                    : 'border-r-amber-500 bg-amber-50/50'
                }`}
              >
                <span className={`font-black text-[10px] uppercase flex items-center gap-1 mb-1 ${
                  item.excellent ? 'text-green-700' : 'text-amber-700'
                }`}>
                  {item.excellent ? (
                    <><Star className="w-3 h-3" /> אופק מצוינות</>
                  ) : (
                    <><AlertCircle className="w-3 h-3" /> {item.title}</>
                  )}
                </span>
                <p className="text-[11px] text-amber-800">{item.content}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}