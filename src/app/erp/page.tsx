'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus,
  ArrowLeft,
  Timer,
  Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { cn } from '@/lib/utils';

const stats = [
  { title: 'شكاوى غير مستلمة', value: '12', icon: Plus, color: 'text-purple-600', bg: 'bg-purple-500/10', trend: 'عالي', up: true },
  { title: 'قيد المعالجة الآن', value: '38', icon: Clock, color: 'text-blue-600', bg: 'bg-blue-500/10', trend: '+5%', up: true },
  { title: 'متجاوزة لـ SLA', value: '5', icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10', trend: '-2', up: false },
  { title: 'نسبة الحل من أول تواصل', value: '84%', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-500/10', trend: '+12%', up: true },
];

const chartData = [
  { name: 'الحسابات', count: 45 },
  { name: 'التطبيق', count: 52 },
  { name: 'الحوالات', count: 38 },
  { name: 'البطاقات', count: 65 },
  { name: 'التمويل', count: 24 },
  { name: 'الأمن', count: 12 },
];

export default function ERPDashboard() {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700">
      {/* Strategic Header */}
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">نظرة عامة على العمليات</h1>
          <p className="text-muted-foreground text-sm">مرحباً أحمد، الوردية الصباحية مستمرة منذ ٤ ساعات. إليك تقرير الأداء المباشر.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-md font-bold h-11 border-primary/10 bg-white">
            <Timer className="w-4 h-4 ml-2" /> تقرير الوردية
          </Button>
          <Button className="rounded-md bg-premium-gradient font-bold h-11 border-none shadow-lg shadow-primary/20">
            توزيع المهام الذكي
          </Button>
        </div>
      </div>

      {/* Methodology KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Card key={i} className="border-none shadow-sm bg-white rounded-md overflow-hidden relative group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-md", s.bg)}>
                  <s.icon className={cn("w-6 h-6", s.color)} />
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md",
                  s.up ? "text-green-600 bg-green-500/10" : "text-destructive bg-destructive/10"
                )}>
                  {s.up ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {s.trend}
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-bold tracking-tight mb-1">{s.value}</span>
                <span className="text-[11px] text-muted-foreground font-bold uppercase tracking-wider">{s.title}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Departmental Load Chart */}
        <Card className="lg:col-span-2 border-none shadow-sm bg-white rounded-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-md font-bold">توزيع الشكاوى حسب الأقسام</CardTitle>
            <div className="flex items-center gap-2">
               <span className="text-[10px] text-muted-foreground font-medium">النشطة حالياً</span>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 11, fontBold: true}} width={80} />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} 
                    cursor={{fill: '#f8fafc'}}
                  />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Critical Actions - Methodology Section 6 & 10 */}
        <div className="flex flex-col gap-4">
           <Card className="border-none shadow-sm bg-white rounded-md">
              <CardHeader className="pb-3 border-b border-slate-50">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-destructive" /> بلاغات أمنية عاجلة
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                 {[
                   { ref: 'WD-2023-9110', type: 'احتيال مالي', time: 'منذ ١٠ دقائق', customer: 'خالد اليافعي' },
                   { ref: 'WD-2023-8842', type: 'عملية غير مصرح بها', time: 'منذ ٢٥ دقيقة', customer: 'سالم بن علي' },
                 ].map((item, i) => (
                   <div key={i} className="p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors cursor-pointer group">
                     <div className="flex justify-between items-start mb-1">
                        <span className="text-[10px] font-bold text-primary">{item.ref}</span>
                        <span className="text-[10px] text-destructive font-bold">{item.time}</span>
                     </div>
                     <p className="text-xs font-bold mb-0.5">{item.type}</p>
                     <p className="text-[10px] text-muted-foreground">{item.customer}</p>
                   </div>
                 ))}
                 <Button variant="ghost" className="w-full h-10 text-[11px] font-bold text-primary rounded-t-none">معالجة الحالات الحرجة</Button>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm bg-white rounded-md">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-500" /> المناوبون حالياً
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                 <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 border border-green-200 flex items-center justify-center text-[10px] font-bold text-green-700">س</div>
                    <div className="flex-1">
                       <p className="text-[11px] font-bold">سارة محمد</p>
                       <p className="text-[9px] text-muted-foreground">قسم البطاقات • ٣ شكاوى قيد المعالجة</p>
                    </div>
                 </div>
                 <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-[10px] font-bold text-blue-700">ع</div>
                    <div className="flex-1">
                       <p className="text-[11px] font-bold">عمر المختار</p>
                       <p className="text-[9px] text-muted-foreground">قسم الحوالات • متاح الآن</p>
                    </div>
                 </div>
              </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
