'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Download, 
  RotateCcw, 
  Calendar, 
  Lock,
  ShieldAlert,
  User,
  Activity,
  ArrowRight,
  Eye,
  FileText,
  Clock,
  ChevronDown,
  Check,
  Loader2,
  Inbox,
  Terminal,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, orderBy, where, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';

/**
 * بيانات سجل الرقابة التجريبية (20 عملية متنوعة وشاملة)
 */
const MOCK_AUDIT_LOGS = [
  { id: 'al1', actorName: 'محمود حساني', action: 'تسجيل دخول ناجح للنظام الإداري', type: 'LOGIN', target: 'بصمة جهاز: Windows 11 | المكلا', severity: 'low', createdAt: Timestamp.fromDate(new Date(Date.now() - 300000)) },
  { id: 'al2', actorName: 'عبير محمد مقرم', action: 'تصدير قائمة حسابات العملاء إلى ملف CSV', type: 'EXPORT_DATA', target: 'وحدة استخراج التقارير', severity: 'medium', createdAt: Timestamp.fromDate(new Date(Date.now() - 1200000)) },
  { id: 'al3', actorName: 'آسيا سعيد بن عبيد', action: 'تغيير إعدادات الخصوصية في مصفوفة الصلاحيات', type: 'CHANGE_PERMISSION', target: 'الموظفة: فاطمة بازياد', severity: 'high', createdAt: Timestamp.fromDate(new Date(Date.now() - 3600000)) },
  { id: 'al4', actorName: 'نظام وصال الآلي', action: 'تنفيذ عملية مسح تلقائي للجلسات المنتهية', type: 'SYSTEM_ACTION', target: 'خادم الجلسات النشطة', severity: 'low', createdAt: Timestamp.fromDate(new Date(Date.now() - 7200000)) },
  { id: 'al5', actorName: 'ساره عوض بن جوبح', action: 'حظر حساب عميل للاشتباه في محاولة اختراق', type: 'UPDATE_USER_STATUS', target: 'العميل: خالد اليافعي', severity: 'critical', createdAt: Timestamp.fromDate(new Date(Date.now() - 14400000)) },
  { id: 'al6', actorName: 'فاطمة عصام باطويل', action: 'إضافة قسم جديد في الهيكل التنظيمي', type: 'CREATE_DEPT', target: 'قسم التمويل العقاري', severity: 'medium', createdAt: Timestamp.fromDate(new Date(Date.now() - 18000000)) },
  { id: 'al7', actorName: 'حنين عبدالعزيز باوزير', action: 'تعديل سياسة الرد الآلي في قاعدة المعرفة', type: 'SETTINGS_CHANGE', target: 'محرك وصال الذكي', severity: 'high', createdAt: Timestamp.fromDate(new Date(Date.now() - 21600000)) },
  { id: 'al8', actorName: 'محمود حساني', action: 'استعراض بيانات عملية مالية حساسة', type: 'VIEW_SENSITIVE', target: 'مرجع البلاغ: WD-2026-0342', severity: 'medium', createdAt: Timestamp.fromDate(new Date(Date.now() - 86400000)) },
  { id: 'al9', actorName: 'آسيا سعيد بن عبيد', action: 'حذف سؤال شائع من واجهة العملاء', type: 'DELETE_ITEM', target: 'سؤال: كيفية تغيير كلمة المرور', severity: 'medium', createdAt: Timestamp.fromDate(new Date(Date.now() - 90000000)) },
  { id: 'al10', actorName: 'عبير محمد مقرم', action: 'تعديل مصفوفة الـ SLA لكافة البلاغات', type: 'SETTINGS_CHANGE', target: 'سياسة الاستجابة الزمنية', severity: 'high', createdAt: Timestamp.fromDate(new Date(Date.now() - 100000000)) },
  { id: 'al11', actorName: 'ساره عوض بن جوبح', action: 'بث تعميم إداري لكافة الموظفين', type: 'SYSTEM_ACTION', target: 'بوابة الموظفين', severity: 'medium', createdAt: Timestamp.fromDate(new Date(Date.now() - 129600000)) },
  { id: 'al12', actorName: 'فاطمة عمر بازياد', action: 'توثيق هوية عميل جديد (KYC)', type: 'UPDATE_USER_VERIFICATION', target: 'العميل: سالم بازياد', severity: 'low', createdAt: Timestamp.fromDate(new Date(Date.now() - 172800000)) },
  { id: 'al13', actorName: 'محمود حساني', action: 'إعادة تعيين كلمة مرور موظف إداري', type: 'CHANGE_PERMISSION', target: 'الموظف: صالح الجابري', severity: 'high', createdAt: Timestamp.fromDate(new Date(Date.now() - 259200000)) },
  { id: 'al14', actorName: 'نظام وصال الآلي', action: 'تنبيه تجاوز مهلة SLA لبلاغ حرج', type: 'SYSTEM_ACTION', target: 'البلاغ: WD-2026-0412', severity: 'high', createdAt: Timestamp.fromDate(new Date(Date.now() - 345600000)) },
  { id: 'al15', actorName: 'عبير محمد مقرم', action: 'تغيير لغة النظام الافتراضية للتقارير', type: 'SETTINGS_CHANGE', target: 'إعدادات الواجهة الإدارية', severity: 'low', createdAt: Timestamp.fromDate(new Date(Date.now() - 432000000)) },
  { id: 'al16', actorName: 'آسيا سعيد بن عبيد', action: 'استعادة سجل محذوف من سلة المحذوفات', type: 'RESTORE_ITEM', target: 'قسم الدعم الفني المباشر', severity: 'medium', createdAt: Timestamp.fromDate(new Date(Date.now() - 518400000)) },
  { id: 'al17', actorName: 'ساره عوض بن جوبح', action: 'إنشاء وردية عمل جديدة (رمضان)', type: 'CREATE_SHIFT', target: 'وردية التهجد الرمضانية', severity: 'low', createdAt: Timestamp.fromDate(new Date(Date.now() - 604800000)) },
  { id: 'al18', actorName: 'حنين عبدالعزيز باوزير', action: 'تفريغ سلة المحذوفات (حذف نهائي)', type: 'DELETE_ITEM', target: 'كافة السجلات التي مضى عليها 30 يوماً', severity: 'critical', createdAt: Timestamp.fromDate(new Date(Date.now() - 691200000)) },
  { id: 'al19', actorName: 'محمود حساني', action: 'إيقاف تفعيل محرك الذكاء الاصطناعي مؤقتاً', type: 'SETTINGS_CHANGE', target: 'بوابة وصال للعملاء', severity: 'high', createdAt: Timestamp.fromDate(new Date(Date.now() - 777600000)) },
  { id: 'al20', actorName: 'نظام وصال الآلي', action: 'توليد التقرير الشهري للأداء المؤسسي', type: 'SYSTEM_ACTION', target: 'وحدة الإحصاءات العامة', severity: 'low', createdAt: Timestamp.fromDate(new Date(Date.now() - 2592000000)) },
];

const actionTypes = [
  'LOGIN', 
  'UPDATE_COMPLAINT', 
  'DELETE_ITEM', 
  'VIEW_SENSITIVE', 
  'CHANGE_PERMISSION', 
  'EXPORT_DATA', 
  'SETTINGS_CHANGE',
  'SYSTEM_ACTION',
  'CREATE_DEPT',
  'CREATE_SHIFT',
  'RESTORE_ITEM',
  'UPDATE_USER_STATUS'
];

export default function AuditLog() {
  const { t, lang, userProfile } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // جلب سجلات الرقابة من Firestore
  const auditQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(collection(firestore, 'auditLogs'), orderBy('createdAt', 'desc'));
  }, [firestore, userProfile]);

  const { data: rawLogs, isLoading } = useCollection(auditQuery);

  const isRtl = lang === 'ar';

  const filteredLogs = useMemo(() => {
    // دمج البيانات الحقيقية مع البيانات التجريبية الضخمة
    const combined = [...(rawLogs || []), ...MOCK_AUDIT_LOGS];
    
    return combined.filter(log => {
      const searchLower = search.toLowerCase();
      const matchesSearch = 
        log.actorName?.toLowerCase().includes(searchLower) || 
        log.action?.toLowerCase().includes(searchLower) ||
        log.target?.toLowerCase().includes(searchLower);
      
      const matchesType = typeFilter === 'all' || log.type === typeFilter;
      
      const itemDate = log.createdAt?.toDate();
      const itemDateStr = itemDate ? format(itemDate, 'yyyy-MM-dd') : '';
      const matchesDateFrom = !dateFrom || itemDateStr >= dateFrom;
      const matchesDateTo = !dateTo || itemDateStr <= dateTo;

      return matchesSearch && matchesType && matchesDateFrom && matchesDateTo;
    }).sort((a, b) => {
      const dateA = a.createdAt?.toMillis() || 0;
      const dateB = b.createdAt?.toMillis() || 0;
      return dateB - dateA;
    });
  }, [rawLogs, search, typeFilter, dateFrom, dateTo]);

  const handleExport = () => {
    if (filteredLogs.length === 0) return;
    const headers = isRtl 
      ? "المنفذ,الإجراء,الهدف,التاريخ,النوع,المستوى\n"
      : "Actor,Action,Target,Date,Type,Severity\n";
    
    const rows = filteredLogs.map(log => {
      const timeStr = log.createdAt ? format(log.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : '---';
      return `"${log.actorName}","${log.action}","${log.target}",${timeStr},${log.type},${log.severity}`;
    }).join("\n");
    
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `audit_log_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const handleReset = () => {
    setSearch('');
    setTypeFilter('all');
    setDateFrom('');
    setDateTo('');
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.4)]';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-blue-500';
      default: return 'bg-slate-300';
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] space-y-4 animate-in fade-in duration-700 overflow-hidden pb-4" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="shrink-0 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm transition-colors">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase leading-none mb-1">{t('audit_log')}</h1>
            <p className="text-muted-foreground text-xs font-medium max-w-2xl leading-relaxed">
               سجل كامل لكافة تحركات الموظفين والعمليات الحساسة في النظام لضمان الامتثال والمساءلة الإدارية.
            </p>
          </div>
        </div>
      </div>

      <div className="shrink-0 bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-xl border border-border shadow-sm transition-colors">
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="relative flex-1 min-w-[250px] group">
            <Search className={cn(
              "absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary",
              isRtl ? "right-3" : "left-3"
            )} />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={cn(
                "h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-xs font-bold placeholder:text-muted-foreground/40 transition-all",
                isRtl ? "pr-10 pl-4" : "pl-10 pr-4"
              )} 
              placeholder={t('search_audit_placeholder')} 
            />
          </div>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0", (dateFrom || dateTo) && "bg-primary text-white border-primary")}>
                <Calendar className="w-3.5 h-3.5 text-primary" /> {t('period')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"} dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_from')}</label>
                  <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={cn("h-10 px-3 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0", typeFilter !== 'all' ? "bg-primary text-white border-primary" : "")}>
                <Filter className="w-3.5 h-3.5 text-primary" /> {t('filters')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-1 rounded-xl border-border bg-card shadow-2xl" align={isRtl ? "start" : "end"}>
              <div className="p-3 border-b bg-muted/20 rounded-t-xl mb-1">
                 <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{t('action_type')}</span>
              </div>
              <div className="max-h-60 overflow-y-auto py-1 custom-scrollbar">
                <button 
                  onClick={() => setTypeFilter('all')}
                  className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", typeFilter === 'all' ? "bg-primary/5 text-primary" : "text-foreground")}
                >
                  {t('all_actions')}
                  {typeFilter === 'all' && <Check className="w-3.5 h-3.5" />}
                </button>
                {actionTypes.map(type => (
                  <button 
                    key={type}
                    onClick={() => setTypeFilter(type)}
                    className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", typeFilter === type ? "bg-primary/5 text-primary" : "text-foreground")}
                  >
                    {t(type.toLowerCase() as any)}
                    {typeFilter === type && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-md transition-all shrink-0" onClick={handleReset}>
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-2xl border border-border/50 transition-colors flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30 hover:bg-transparent">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('actor')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('action_type')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('details')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]", isRtl ? "text-right" : "text-left")}>{t('timestamp')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b text-center font-black uppercase tracking-widest text-[10px] px-4 py-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]")}>{t('security_level')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {isLoading ? (
                <tr><td colSpan={5} className="h-48 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-30" /></td></tr>
              ) : filteredLogs.length > 0 ? filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-primary/[0.02] transition-colors h-16 border-b-border/20 last:border-0">
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-xs shadow-sm">{log.actorName?.charAt(0)}</div>
                      <div className="flex flex-col">
                         <span className="text-xs font-black text-foreground">{log.actorName}</span>
                         <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60">طاقم العمل</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                     <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary rounded-md uppercase py-1 px-2.5">
                        {log.type}
                     </Badge>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex flex-col gap-0.5 max-w-xs">
                      <span className="text-xs font-bold text-foreground leading-tight truncate">{log.action}</span>
                      <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1 opacity-70 truncate">
                         <Terminal className="w-3 h-3" /> {log.target}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-[10px] font-mono text-muted-foreground ltr whitespace-nowrap">
                     <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-muted-foreground/50" /> {log.createdAt ? format(log.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : '---'}
                     </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                     <div className="flex justify-center items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", getSeverityColor(log.severity))} />
                        <span className="text-[9px] font-black uppercase text-muted-foreground/60">{log.severity}</span>
                     </div>
                  </td>
                </tr>
              )) : (
                <tr>
                   <td colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/40 italic">
                      <Inbox className="w-12 h-12" />
                      <p className="text-sm font-bold">{isRtl ? 'لا توجد سجلات رقابية مطابقة' : 'No matching audit logs'}</p>
                    </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Security Protocol Info Strip */}
      <div className="shrink-0 p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm transition-colors">
         <div className="p-2.5 bg-white rounded-lg shadow-sm text-primary shrink-0 border border-border/50">
            <Zap className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{isRtl ? "نظام الرقابة اللحظية" : "Live Audit System"}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              يتم توثيق كافة العمليات الإدارية والتقنية الحساسة آلياً في هذا السجل. هذا المستند محمي ومؤمن ولا يمكن حذفه لضمان أعلى معايير الشفافية والمساءلة في بنك بن دول الإسلامي.
            </p>
         </div>
      </div>
    </div>
  );
}

function CompactStat({ label, value, color, icon: Icon }: any) {
  return (
    <div className="flex items-center gap-2.5 group">
       <div className={cn("p-1.5 rounded-md transition-transform group-hover:scale-105 shadow-sm", color.replace('text-', 'bg-') + '/10')}>
         <Icon className={cn("w-4 h-4", color)} />
       </div>
       <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-tight">
            {label}:
          </span>
          <span className={cn("text-sm font-black font-mono tracking-tighter", color)}>{value}</span>
       </div>
    </div>
  );
}
