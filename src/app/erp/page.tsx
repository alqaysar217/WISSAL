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
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line 
} from 'recharts';
import { cn } from '@/lib/utils';

const stats = [
  { title: 'شكاوى جديدة', value: '24', icon: Plus, color: 'text-blue-600', bg: 'bg-blue-500/10', trend: '+12%', up: true },
  { title: 'قيد المراجعة', value: '42', icon: Clock, color: 'text-orange-600', bg: 'bg-orange-500/10', trend: '+5%', up: true },
  { title: 'تم الحل اليوم', value: '18', icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-500/10', trend: '-2%', up: false },
  { title: 'متجاوزة لـ SLA', value: '3', icon: AlertCircle, color: 'text-destructive', bg: 'bg-destructive/10', trend: '-10%', up: false },
];

const chartData = [
  { name: 'الأحد', complaints: 45 },
  { name: 'الأثنين', complaints: 52 },
  { name: 'الثلاثاء', complaints: 38 },
  { name: 'الأربعاء', complaints: 65 },
  { name: 'الخميس', complaints: 48 },
  { name: 'الجمعة', complaints: 24 },
  { name: 'السبت', complaints: 30 },
];

export default function ERPDashboard() {
  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-700">
      {/* Welcome Header */}
      <div className="flex justify-between items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">نظرة عامة على العمليات</h1>
          <p className="text-muted-foreground text-sm">مرحباً أحمد، إليك ملخص أداء الفريق والشكاوى الحالية.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-md font-bold h-11 border-primary/10">تصدير تقرير اليوم</Button>
          <Button className="rounded-md bg-premium-gradient font-bold h-11 border-none shadow-lg shadow-primary/20">
            توزيع الشكاوى آلياً
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Card key={i} className="border-none shadow-sm bg-white/90 backdrop-blur-md rounded-md overflow-hidden relative group">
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
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{s.title}</span>
              </div>
              {/* Subtle background accent */}
              <div className={cn("absolute -bottom-2 -left-2 w-12 h-12 opacity-5 group-hover:scale-150 transition-transform duration-500 rounded-full", s.bg)} />
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <Card className="lg:col-span-2 border-none shadow-sm bg-white rounded-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-md font-bold">حجم الشكاوى (آخر ٧ أيام)</CardTitle>
            <div className="flex items-center gap-2">
               <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                  <span className="text-[10px] text-muted-foreground font-medium">الواردة</span>
               </div>
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#64748b'}} />
                  <Tooltip 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} 
                    cursor={{fill: '#f8fafc'}}
                  />
                  <Bar dataKey="complaints" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Urgent Actions / Recently assigned */}
        <Card className="border-none shadow-sm bg-white rounded-md">
           <CardHeader>
             <CardTitle className="text-md font-bold">بانتظار إجراء عاجل</CardTitle>
           </CardHeader>
           <CardContent className="flex flex-col gap-4">
              {[
                { ref: 'WD-2023-8842', type: 'احتيال محتمل', time: 'منذ ١٥ دقيقة', priority: 'CRITICAL' },
                { ref: 'WD-2023-7521', type: 'تأخر حوالة دولية', time: 'منذ ساعة', priority: 'HIGH' },
                { ref: 'WD-2023-9910', type: 'مشكلة صراف آلي', time: 'منذ ساعتين', priority: 'MEDIUM' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50/50 rounded-md border border-primary/5 hover:bg-slate-50 transition-colors cursor-pointer group">
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="text-[10px] font-bold text-primary">{item.ref}</span>
                    <span className="text-xs font-bold truncate">{item.type}</span>
                    <span className="text-[10px] text-muted-foreground">{item.time}</span>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                     <div className={cn(
                       "w-1.5 h-1.5 rounded-full",
                       item.priority === 'CRITICAL' ? 'bg-destructive' : item.priority === 'HIGH' ? 'bg-orange-500' : 'bg-blue-500'
                     )} title={item.priority} />
                     <ArrowLeft className="w-3 h-3 text-muted-foreground/30 group-hover:text-primary transition-colors" />
                  </div>
                </div>
              ))}
              <Button variant="ghost" className="w-full text-xs text-primary font-bold mt-2">عرض الكل</Button>
           </CardContent>
        </Card>
      </div>
    </div>
  );
}
