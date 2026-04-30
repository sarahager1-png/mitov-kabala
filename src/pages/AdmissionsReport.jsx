import React, { useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, PieChart as PieChartIcon, Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

const DECISION_COLORS = {
  'התקבלה': '#10b981',
  'על תנאי': '#f59e0b',
  'נדחתה': '#ef4444',
  'בטיפול': '#94a3b8'
};

export default function AdmissionsReport() {
  // Get current user
  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me()
  });

  // Fetch data for current schools only
  const { data: registrations = [] } = useQuery({
    queryKey: ['registrations', currentUser?.schoolIds],
    queryFn: () => {
      if (!currentUser?.schoolIds || currentUser.schoolIds.length === 0) return [];
      return Promise.all(
        currentUser.schoolIds.map(schoolId =>
          base44.entities.Registration.filter(
            { schoolId },
            '-created_date'
          )
        )
      ).then(results => results.flat());
    },
    enabled: !!currentUser?.schoolIds?.length
  });

  const { data: emailTemplates = [] } = useQuery({
    queryKey: ['emailTemplates'],
    queryFn: () => base44.entities.EmailTemplate.list()
  });

  // Analyze data
  const analysis = useMemo(() => {
    if (registrations.length === 0) {
      return {
        totalApplications: 0,
        decisionStats: {},
        scoreDistribution: [],
        timelineTrends: [],
        academicComparison: [],
        emailStats: {}
      };
    }

    // Decision statistics
    const decisionStats = registrations.reduce((acc, reg) => {
      const decision = reg.decision || 'בטיפול';
      acc[decision] = (acc[decision] || 0) + 1;
      return acc;
    }, {});

    // Score distribution (bins)
    const scoreBins = {
      '0-20': 0,
      '21-40': 0,
      '41-60': 0,
      '61-80': 0,
      '81-100': 0
    };
    registrations.forEach(reg => {
      if (reg.totalScore <= 20) scoreBins['0-20']++;
      else if (reg.totalScore <= 40) scoreBins['21-40']++;
      else if (reg.totalScore <= 60) scoreBins['41-60']++;
      else if (reg.totalScore <= 80) scoreBins['61-80']++;
      else scoreBins['81-100']++;
    });

    const scoreDistribution = Object.entries(scoreBins).map(([range, count]) => ({
      range,
      count
    }));

    // Time trends (grouped by date)
    const timelineMap = {};
    registrations.forEach(reg => {
      if (reg.created_date) {
        const date = new Date(reg.created_date).toLocaleDateString('he-IL');
        if (!timelineMap[date]) {
          timelineMap[date] = { date, count: 0, avgScore: 0, scores: [] };
        }
        timelineMap[date].count++;
        timelineMap[date].scores.push(reg.totalScore || 0);
      }
    });

    const timelineTrends = Object.values(timelineMap).map(item => ({
      date: item.date,
      count: item.count,
      avgScore: Math.round(item.scores.reduce((a, b) => a + b, 0) / item.scores.length)
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    // Academic comparison by previous school
    const schoolMap = {};
    registrations.forEach(reg => {
      const school = reg.prevSchool || 'לא ציין';
      if (!schoolMap[school]) {
        schoolMap[school] = { scores: [], count: 0, decisions: {} };
      }
      schoolMap[school].scores.push(reg.totalScore || 0);
      schoolMap[school].count++;
      const decision = reg.decision || 'בטיפול';
      schoolMap[school].decisions[decision] = (schoolMap[school].decisions[decision] || 0) + 1;
    });

    const academicComparison = Object.entries(schoolMap).map(([school, data]) => ({
      school: school.substring(0, 15),
      avgScore: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
      count: data.count
    })).sort((a, b) => b.avgScore - a.avgScore).slice(0, 10);

    // Email statistics
    const emailStats = registrations.reduce((acc, reg) => {
      if (reg.emailsSent?.confirmation) acc.confirmationSent = (acc.confirmationSent || 0) + 1;
      if (reg.emailsSent?.decision) acc.decisionSent = (acc.decisionSent || 0) + 1;
      return acc;
    }, {});

    return {
      totalApplications: registrations.length,
      decisionStats,
      scoreDistribution,
      timelineTrends,
      academicComparison,
      emailStats
    };
  }, [registrations]);

  const decisionChartData = Object.entries(analysis.decisionStats).map(([name, value]) => ({
    name,
    value,
    fill: DECISION_COLORS[name]
  }));

  const avgScore = useMemo(() => {
    if (registrations.length === 0) return 0;
    return Math.round(
      registrations.reduce((sum, reg) => sum + (reg.totalScore || 0), 0) / registrations.length
    );
  }, [registrations]);

  const emailTemplateStats = useMemo(() => {
    return {
      total: emailTemplates.length,
      active: emailTemplates.filter(t => t.isActive).length,
      byType: emailTemplates.reduce((acc, t) => {
        acc[t.type] = (acc[t.type] || 0) + 1;
        return acc;
      }, {})
    };
  }, [emailTemplates]);

  return (
    <div className="min-h-screen bg-[#fcfaf7] p-4 md:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <header className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-8 h-8 text-blue-900" />
                <h1 className="text-3xl font-black text-blue-900">דוח ניתוח תהליך הקבלה</h1>
              </div>
              <p className="text-slate-500 text-sm">ניתוח מקיף של כל המועמדויות, הציונים והחלטות</p>
            </div>
            <Link
              to={createPageUrl('Admissions')}
              className="bg-blue-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-black transition flex items-center gap-2 shadow-lg text-sm"
            >
              <ArrowRight className="w-4 h-4" />
              חזרה לטופס קבלה
            </Link>
          </div>
        </header>

        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <p className="text-slate-600 text-sm font-bold mb-2">סה"כ מועמדויות</p>
              <p className="text-4xl font-black text-blue-900">{analysis.totalApplications}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardContent className="p-6">
              <p className="text-slate-600 text-sm font-bold mb-2">ממוצע ציוני</p>
              <p className="text-4xl font-black text-green-900">{avgScore}</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-6">
              <p className="text-slate-600 text-sm font-bold mb-2">מיילים שנשלחו</p>
              <p className="text-4xl font-black text-purple-900">
                {(analysis.emailStats?.confirmationSent || 0) + (analysis.emailStats?.decisionSent || 0)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
            <CardContent className="p-6">
              <p className="text-slate-600 text-sm font-bold mb-2">תבניות פעילות</p>
              <p className="text-4xl font-black text-amber-900">{emailTemplateStats.active}</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Decision Distribution */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="w-5 h-5" />
                התפלגות החלטות
              </CardTitle>
            </CardHeader>
            <CardContent>
              {decisionChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={decisionChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {decisionChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-80 flex items-center justify-center text-slate-400">אין נתונים</div>
              )}
              <div className="mt-4 space-y-2">
                {decisionChartData.map(item => (
                  <div key={item.name} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                      <span className="text-sm font-bold text-slate-700">{item.name}</span>
                    </div>
                    <Badge>{item.value}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Score Distribution */}
          <Card className="bg-white shadow-lg">
            <CardHeader>
              <CardTitle>התפלגות ציונים</CardTitle>
            </CardHeader>
            <CardContent>
              {analysis.scoreDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analysis.scoreDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="range" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-80 flex items-center justify-center text-slate-400">אין נתונים</div>
              )}
            </CardContent>
          </Card>

          {/* Timeline Trends */}
          <Card className="bg-white shadow-lg lg:col-span-2">
            <CardHeader>
              <CardTitle>מגמות ציונים לאורך זמן</CardTitle>
            </CardHeader>
            <CardContent>
              {analysis.timelineTrends.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analysis.timelineTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="avgScore" 
                      stroke="#3b82f6" 
                      name="ממוצע ציון"
                      strokeWidth={2}
                      dot={{ fill: '#3b82f6', r: 5 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="count" 
                      stroke="#10b981" 
                      name="מספר מועמדויות"
                      strokeWidth={2}
                      dot={{ fill: '#10b981', r: 5 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-80 flex items-center justify-center text-slate-400">אין נתונים</div>
              )}
            </CardContent>
          </Card>

          {/* Academic Comparison by School */}
          <Card className="bg-white shadow-lg lg:col-span-2">
            <CardHeader>
              <CardTitle>השוואת ממוצעי ציונים לפי המוסד הקודם</CardTitle>
            </CardHeader>
            <CardContent>
              {analysis.academicComparison.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" dataKey="count" name="מספר מועמדים" />
                    <YAxis type="number" dataKey="avgScore" name="ממוצע ציון" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter name="מוסדות" data={analysis.academicComparison} fill="#3b82f6" />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-80 flex items-center justify-center text-slate-400">אין נתונים</div>
              )}
              <div className="mt-4 max-h-48 overflow-y-auto">
                <div className="space-y-2">
                  {analysis.academicComparison.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg">
                      <span className="text-sm font-bold text-slate-700">{item.school}</span>
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{item.count} מועמדים</Badge>
                        <span className="text-sm font-black text-blue-900">{item.avgScore}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Email Statistics */}
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              סטטיסטיקות מיילים אוטומטיים
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <p className="text-slate-600 text-sm font-bold mb-2">מיילי אישור</p>
              <p className="text-3xl font-black text-blue-900">{analysis.emailStats?.confirmationSent || 0}</p>
              <p className="text-xs text-slate-500 mt-2">מיילים שנשלחו לאישור קבלת מסמכים</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <p className="text-slate-600 text-sm font-bold mb-2">מיילי החלטה</p>
              <p className="text-3xl font-black text-green-900">{analysis.emailStats?.decisionSent || 0}</p>
              <p className="text-xs text-slate-500 mt-2">מיילים שנשלחו עם החלטות קבלה</p>
            </div>
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
              <p className="text-slate-600 text-sm font-bold mb-2">תבניות זמינות</p>
              <p className="text-3xl font-black text-amber-900">{emailTemplateStats.total}</p>
              <p className="text-xs text-slate-500 mt-2">{emailTemplateStats.active} תבניות פעילות</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}