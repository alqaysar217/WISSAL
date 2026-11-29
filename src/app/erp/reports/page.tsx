
'use client';

import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Users, 
  Download, 
  Calendar,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { 
  Bar, 
  BarChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Line,
  LineChart,
  Area,
  AreaChart
} from 'recharts';

const data = [
  { name: 'الأحد', complaints: 45, solved: 38 },
  { name: 'الاثنين', complaints: 52, solved: 48 },
  { name: 'الثلاثاء', complaints: 61, solved: 42 },
  { name: 'الأربعاء', complaints: 38, solved: 55 },
  { name: 'الخميس', complaints: 48, solved: 45 },
];

export default function SystemReports() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('reports')}</h1>
            <p className="text-muted-foreground text-xs font-medium">تحليل مؤشرات الأداء (KPIs) وقياس كفاءة معالجة البلاغات</p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none font-bold gap-2 border-primary/10 bg-card">
            <Calendar className="w-4 h-4" /> اختيار الفترة
          </Button>
          <Button className="flex-1 md:flex-none bg-premium-gradient border-none font-bold gap-2 shadow-lg shadow-primary/20">
            <Download className="w-4 h-4" /> تصدير التقرير التحليلي
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KPIItem title="متوسط زمن الحل" value="١٨ ساعة" trend="+١٥٪" up={false} icon={Clock} color="text-blue-600" bg="bg-blue-500/10" />
        <KPIItem title="نسبة الحل من أول تواصل" value="٨٤٪" trend="+٨٪" up={true} icon={CheckCircle2} color="text-green-600" bg="bg-green-500/10" />
        <KPIItem title="رضا العملاء" value="٤.٨ / ٥" trend="+٢٪" up={true} icon={TrendingUp} color="text-purple-600" bg="bg-purple-500/10" />
        <KPIItem title="البلاغات المتأخرة" value="١٢" trend="-٥" up={true} icon={AlertCircle} color="text-destructive" bg="bg-destructive/10" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm overflow-hidden">
          <CardHeader className="border-b bg-muted/20">
            <CardTitle className="text-sm font-black uppercase tracking-tight">حجم البلاغات الأسبوعي</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorC" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} orientation={isRtl ? "right" : "left"} />
                  <YAxis hide />
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                  <Area type="monotone" dataKey="complaints" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorC)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm overflow-hidden">
          <CardHeader className="border-b bg-muted/20">
            <CardTitle className="text-sm font-black uppercase tracking-tight">معدل الحل مقابل الوارد</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700}} />
                  <YAxis hide />
                  <Tooltip />
                  <Bar dataKey="complaints" fill="hsl(var(--primary)/0.2)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="solved" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KPIItem({ title, value, trend, up, icon: Icon, color, bg }: any) {
  return (
    <Card className="border-none shadow-sm relative group overflow-hidden">
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className={cn("p-2.5 rounded-lg", bg)}>
            <Icon className={cn("w-5 h-5", color)} />
          </div>
          <div className={cn(
            "flex items-center gap-0.5 text-[10px] font-black px-2 py-0.5 rounded-md",
            up ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"
          )}>
            {up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            {trend}
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-2xl font-black tracking-tight">{value}</p>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{title}</p>
        </div>
      </CardContent>
    </Card>
  );
}
