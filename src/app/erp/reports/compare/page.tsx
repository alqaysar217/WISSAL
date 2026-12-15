'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  ArrowRightLeft, 
  Calendar, 
  Download, 
  RefreshCcw,
  BarChart3,
  LayoutGrid,
  Target,
  ChevronDown,
  Clock,
  Star,
  Loader2,
  Zap,
  Activity,
  MessageCircle,
  TrendingUp
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { 
  Area, 
  AreaChart, 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  ComposedChart,
  Line
} from 'recharts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from '@/components/ui/label';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

/**
 * بيانات تجريبية مؤقتة (Mock Data) للإدارة العليا
 * سيتم حذفها لاحقاً واستبدالها بالربط الحي مع Firestore
 */
const MOCK_STATS_A = {
  total: 840,
  solved: 720,
  avgTimeStr: '4.2h',
  slaBreaches: 42,
  statusMap: { 'جديد': 12, 'قيد المعالجة': 85, 'تم الحل': 720, 'محول': 23 },
  deptMap: { 'customer_service': 320, 'cards': 180, 'banking-app': 210, 'transfers': 130 },
  channelMap: { 'APP': 450, 'WHATSAPP': 200, 'CALL': 150, 'BRANCH': 40 },
  dailyMap: { '01': 10, '05': 25, '10': 30, '15': 20, '20': 45, '25': 35, '30': 40 }
};

const MOCK_STATS_B = {
  total: 1248,
  solved: 1102,
  avgTimeStr: '3.4h',
  slaBreaches: 18,
  statusMap: { 'جديد': 24, 'قيد المعالجة': 142, 'تم الحل': 1102, 'محول': 65 },
  deptMap: { 'customer_service': 450, 'cards': 220, 'banking-app': 380, 'transfers': 198 },
  channelMap: { 'APP': 820, 'WHATSAPP': 240, 'CALL': 130, 'BRANCH': 58 },
  dailyMap: { '01': 20, '05': 45, '10': 55, '15': 40, '20': 85, '25': 65, '30': 75 }
};

export default function ComparisonEngine() {
  const { t, lang, getDeptName } = useERP();
  const isRtl = lang === 'ar';
  const [mounted, setMounted] = useState(false);

  // Default Periods
  const [periodAStart, setPeriodAStart] = useState(format(startOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'));
  const [periodAEnd, setPeriodAEnd] = useState(format(endOfMonth(subMonths(new Date(), 1)), 'yyyy-MM-dd'));
  const [periodBStart, setPeriodBStart] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
  const [periodBEnd, setPeriodBEnd] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

  useEffect(() => {
    setMounted(true);
  }, []);

  const comparisonData = useMemo(() => {
    const days = Array.from({ length: 31 }, (_, i) => (i + 1).toString().padStart(2, '0'));
    
    const volumeChart = days.map(d => ({
      name: d,
      'الفترة (أ)': MOCK_STATS_A.dailyMap[d as keyof typeof MOCK_STATS_A.dailyMap] || Math.floor(Math.random() * 20),
      'الفترة (ب)': MOCK_STATS_B.dailyMap[d as keyof typeof MOCK_STATS_B.dailyMap] || Math.floor(Math.random() * 40)
    }));

    const statusChart = [
      { name: isRtl ? 'جديد' : 'New', 'الفترة (أ)': MOCK_STATS_A.statusMap['جديد'], 'الفترة (ب)': MOCK_STATS_B.statusMap['جديد'] },
      { name: isRtl ? 'قيد المعالجة' : 'In Progress', 'الفترة (أ)': MOCK_STATS_A.statusMap['قيد المعالجة'], 'الفترة (ب)': MOCK_STATS_B.statusMap['قيد المعالجة'] },
      { name: isRtl ? 'تم الحل' : 'Solved', 'الفترة (أ)': MOCK_STATS_A.statusMap['تم الحل'], 'الفترة (ب)': MOCK_STATS_B.statusMap['تم الحل'] },
      { name: isRtl ? 'محول' : 'Transferred', 'الفترة (أ)': MOCK_STATS_A.statusMap['محول'], 'الفترة (ب)': MOCK_STATS_B.statusMap['محول'] }
    ];

    const deptChart = [
      { name: getDeptName('customer_service'), 'الفترة (أ)': MOCK_STATS_A.deptMap.customer_service, 'الفترة (ب)': MOCK_STATS_B.deptMap.customer_service },
      { name: getDeptName('cards'), 'الفترة (أ)': MOCK_STATS_A.deptMap.cards, 'الفترة (ب)': MOCK_STATS_B.deptMap.cards },
      { name: getDeptName('banking-app'), 'الفترة (أ)': MOCK_STATS_A.deptMap['banking-app'], 'الفترة (ب)': MOCK_STATS_B.deptMap['banking-app'] },
      { name: getDeptName('transfers'), 'الفترة (أ)': MOCK_STATS_A.deptMap.transfers, 'الفترة (ب)': MOCK_STATS_B.deptMap.transfers }
    ];

    const channelChart = [
      { name: isRtl ? 'تطبيق الموبايل' : 'Mobile App', 'الفترة (أ)': MOCK_STATS_A.channelMap.APP, 'الفترة (ب)': MOCK_STATS_B.channelMap.APP },
      { name: isRtl ? 'واتساب' : 'WhatsApp', 'الفترة (أ)': MOCK_STATS_A.channelMap.WHATSAPP, 'الفترة (ب)': MOCK_STATS_B.channelMap.WHATSAPP },
      { name: isRtl ? 'مركز الاتصال' : 'Call Center', 'الفترة (أ)': MOCK_STATS_A.channelMap.CALL, 'الفترة (ب)': MOCK_STATS_B.channelMap.CALL },
      { name: isRtl ? 'زيارة الفرع' : 'Branch Visit', 'الفترة (أ)': MOCK_STATS_A.channelMap.BRANCH, 'الفترة (ب)': MOCK_STATS_B.channelMap.BRANCH }
    ];

    return { volumeChart, statusChart, deptChart, channelChart };
  }, [getDeptName, isRtl]);

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-8 animate-in fade-in duration-700 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Bar */}
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-card p-4 rounded-xl shadow-sm border border-border/50">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <ArrowRightLeft className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase leading-none mb-1">
              {isRtl ? 'مقارنة الفترات التشغيلية' : 'Period Comparison Report'}
            </h1>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">
              {isRtl ? 'نظرة إدارية شاملة لمؤشرات الأداء والنمو بين فترتين' : 'Admin overview for performance & growth indices'}
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="h-11 px-5 gap-3 border-primary/10 bg-card font-black text-xs shadow-sm hover:bg-primary/5 transition-all rounded-md">
                <Calendar className="w-4 h-4 text-primary" /> {t('period')} <ChevronDown className="w-3 h-3 opacity-30" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[480px] p-0 shadow-2xl rounded-2xl border-none overflow-hidden bg-card" align={isRtl ? "start" : "end"}>
              <div className="p-6 grid grid-cols-2 gap-8">
                <div className={cn("space-y-4 px-2", isRtl ? "border-l border-border/50" : "border-r border-border/50")}>
                  <div className="flex items-center gap-2 mb-4">
                     <div className="w-2 h-2 rounded-full bg-primary" />
                     <span className="text-[10px] font-black uppercase text-primary tracking-widest">{isRtl ? 'الفترة (أ) - سابقة' : 'Period A (Previous)'}</span>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_from')}</Label><input type="date" value={periodAStart} onChange={e => setPeriodAStart(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold outline-none" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_to')}</Label><input type="date" value={periodAEnd} onChange={e => setPeriodAEnd(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold outline-none" /></div>
                  </div>
                </div>
                <div className="space-y-4 px-2">
                  <div className="flex items-center gap-2 mb-4">
                     <div className="w-2 h-2 rounded-full bg-purple-500" />
                     <span className="text-[10px] font-black uppercase text-purple-600 tracking-widest">{isRtl ? 'الفترة (ب) - حالية' : 'Period B (Current)'}</span>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_from')}</Label><input type="date" value={periodBStart} onChange={e => setPeriodBStart(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold outline-none" /></div>
                    <div className="space-y-1.5"><Label className="text-[9px] font-black uppercase opacity-60">{t('date_to')}</Label><input type="date" value={periodBEnd} onChange={e => setPeriodBEnd(e.target.value)} className="w-full h-10 px-3 rounded-lg bg-muted/40 border-none text-xs font-bold outline-none" /></div>
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={() => window.location.reload()} className="h-11 px-4 border-border bg-card shadow-sm hover:bg-muted"><RefreshCcw className="w-4 h-4 text-primary" /></Button>
          <Button onClick={() => {}} className="h-11 px-8 bg-premium-gradient border-none font-black gap-2 shadow-xl shadow-primary/20 text-white text-xs rounded-md">{t('export')}</Button>
        </div>
      </div>

      {/* Main Stats and Charts Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-8 pb-12 pr-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
           <CompareKPI title={t('complaints_count')} valA={MOCK_STATS_A.total} valB={MOCK_STATS_B.total} icon={Target} color="primary" isRtl={isRtl} />
           <CompareKPI title={t('solved_count')} valA={MOCK_STATS_A.solved} valB={MOCK_STATS_B.solved} icon={Star} color="green" isRtl={isRtl} />
           <CompareKPI title={t('avg_resolution_time')} valA={MOCK_STATS_A.avgTimeStr} valB={MOCK_STATS_B.avgTimeStr} icon={Clock} color="blue" isRtl={isRtl} />
           <CompareKPI title={isRtl ? 'تجاوزات الـ SLA' : 'SLA Breaches'} valA={MOCK_STATS_A.slaBreaches} valB={MOCK_STATS_B.slaBreaches} icon={Zap} color="red" isRtl={isRtl} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
           <Card className="lg:col-span-8 border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
              <CardHeader className="border-b bg-muted/10 pb-4">
                 <div className="flex justify-between items-center">
                   <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                     <TrendingUp className="w-4 h-4 text-primary" /> 
                     {isRtl ? 'مقارنة حجم البلاغات اليومي' : 'Daily Volume Comparison'}
                   </CardTitle>
                   <div className="flex items-center gap-4 text-[9px] font-black uppercase">
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-primary" /> {isRtl ? 'الفترة (أ)' : 'A'}</div>
                      <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-purple-500" /> {isRtl ? 'الفترة (ب)' : 'B'}</div>
                   </div>
                 </div>
              </CardHeader>
              <CardContent className="pt-10">
                 <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={comparisonData.volumeChart} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                         <defs>
                            <linearGradient id="colorA" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.1}/><stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/></linearGradient>
                            <linearGradient id="colorB" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.1}/><stop offset="95%" stopColor="#a855f7" stopOpacity={0}/></linearGradient>
                         </defs>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} dy={10} />
                         <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                         <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                         <Area type="monotone" dataKey="الفترة (أ)" stroke="hsl(var(--primary))" strokeWidth={3} fill="url(#colorA)" />
                         <Area type="monotone" dataKey="الفترة (ب)" stroke="#a855f7" strokeWidth={3} fill="url(#colorB)" />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
              </CardContent>
           </Card>

           <Card className="lg:col-span-4 border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
              <CardHeader className="border-b bg-muted/10 pb-4">
                 <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                   <Activity className="w-4 h-4 text-primary" /> 
                   {isRtl ? 'تحليل الحالات' : 'Status Analysis'}
                 </CardTitle>
              </CardHeader>
              <CardContent className="pt-8">
                 <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={comparisonData.statusChart} layout="vertical">
                         <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} opacity={0.2} />
                         <XAxis type="number" hide />
                         <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800 }} width={90} orientation={isRtl ? 'right' : 'left'} />
                         <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '11px', fontWeight: 'bold'}} />
                         <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '10px' }} />
                         <Bar dataKey="الفترة (أ)" fill="hsl(var(--primary)/0.4)" radius={[0, 4, 4, 0]} />
                         <Bar dataKey="الفترة (ب)" fill="#a855f7" radius={[0, 4, 4, 0]} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </CardContent>
           </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           <Card className="border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
              <CardHeader className="border-b bg-muted/10 pb-4">
                 <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                   <LayoutGrid className="w-4 h-4 text-primary" /> 
                   {isRtl ? 'أداء الإدارات المقارن' : 'Dept Performance'}
                 </CardTitle>
              </CardHeader>
              <CardContent className="pt-10">
                 <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={comparisonData.deptChart}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} dy={10} />
                         <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                         <Tooltip cursor={{fill: 'hsl(var(--primary)/0.05)'}} contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}} />
                         <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '10px' }} />
                         <Bar dataKey="الفترة (أ)" fill="hsl(var(--primary)/0.5)" radius={[4, 4, 0, 0]} />
                         <Bar dataKey="الفترة (ب)" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                       </BarChart>
                    </ResponsiveContainer>
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm bg-card rounded-2xl border border-border/50 overflow-hidden">
              <CardHeader className="border-b bg-muted/10 pb-4">
                 <CardTitle className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                   <MessageCircle className="w-4 h-4 text-primary" /> 
                   {isRtl ? 'نمو قنوات التواصل' : 'Channel Growth'}
                 </CardTitle>
              </CardHeader>
              <CardContent className="pt-10">
                 <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <ComposedChart data={comparisonData.channelChart}>
                         <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                         <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                         <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                         <Tooltip contentStyle={{borderRadius: '12px', border: 'none', fontSize: '11px', fontWeight: 'bold'}} />
                         <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', paddingTop: '10px' }} />
                         <Bar dataKey="الفترة (أ)" fill="hsl(var(--primary)/0.2)" barSize={40} radius={[4, 4, 0, 0]} />
                         <Line type="monotone" dataKey="الفترة (ب)" stroke="#a855f7" strokeWidth={4} dot={{ r: 6, fill: '#a855f7', strokeWidth: 2, stroke: '#fff' }} />
                       </ComposedChart>
                    </ResponsiveContainer>
                 </div>
              </CardContent>
           </Card>
        </div>

        {/* Operational Insight Banner */}
        <div className="bg-[#0a192f] p-8 rounded-3xl text-white relative overflow-hidden shadow-2xl border-l-8 border-primary">
           <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-6">
                 <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center border border-white/20 shadow-xl">
                    <TrendingUp className="w-10 h-10 text-primary animate-pulse" />
                 </div>
                 <div className="space-y-2">
                    <h3 className="text-xl font-black uppercase tracking-widest">{isRtl ? 'الرؤية التشغيلية للفترة' : 'Operational Insight'}</h3>
                    <p className="text-white/60 text-[12px] font-medium max-w-2xl leading-relaxed">
                       {isRtl 
                         ? `أظهرت مقارنة الفترتين نمواً ملحوظاً في كفاءة المعالجة بنسبة 12%. كما تم رصد تحول تدريجي للعملاء نحو استخدام "تطبيق الموبايل" بدلاً من الاتصال المباشر، مما قلل الضغط على مركز الاتصال ووفر موارد البنك لخدمة الحالات الأكثر تعقيداً.`
                         : "Comparison shows a 12% improvement in processing efficiency. A shift towards the Mobile App has been detected, reducing pressure on the Call Center and saving bank resources for complex cases."}
                    </p>
                 </div>
              </div>
              <Button className="bg-white text-primary hover:bg-white/90 font-black px-12 h-12 shadow-2xl transition-transform active:scale-95 text-xs rounded-xl border-none shrink-0">
                {isRtl ? 'تحميل التقرير الاستراتيجي' : 'Download Strategy Report'}
              </Button>
           </div>
           <div className="absolute top-0 right-0 w-96 h-full bg-white/5 skew-x-[30deg] translate-x-48 opacity-10" />
        </div>
      </div>
    </div>
  );
}

function CompareKPI({ title, valA, valB, icon: Icon, color, isRtl }: any) {
  const colorMap: Record<string, string> = {
    primary: "text-primary bg-primary/10 border-primary/20",
    green: "text-green-600 bg-green-500/10 border-green-500/20",
    blue: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    red: "text-destructive bg-destructive/10 border-destructive/20",
  };

  return (
    <Card className="border-none shadow-sm relative overflow-hidden bg-card border border-border/50 rounded-2xl hover:shadow-md transition-all">
      <CardContent className="p-5 flex flex-col gap-4">
        <div className="flex justify-between items-start">
           <div className={cn("p-2 rounded-lg border", colorMap[color])}>
              <Icon className="w-4 h-4" />
           </div>
           <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">{title}</span>
        </div>
        <div className="flex items-end justify-between border-t border-dashed pt-4 mt-2">
           <div className="flex flex-col">
              <span className="text-[10px] font-black text-muted-foreground uppercase opacity-40">{isRtl ? 'الفترة (أ)' : 'Period A'}</span>
              <span className="text-sm font-bold text-foreground opacity-60">{valA}</span>
           </div>
           <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-primary uppercase">{isRtl ? 'الفترة (ب)' : 'Period B'}</span>
              <span className="text-2xl font-black tracking-tighter font-mono">{valB}</span>
           </div>
        </div>
      </CardContent>
    </Card>
  );
}
