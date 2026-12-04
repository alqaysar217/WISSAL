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
  Check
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

// أنواع العمليات الرقابية (مفاتيح للترجمة)
const actionTypes = ['LOGIN', 'UPDATE_COMPLAINT', 'DELETE_ITEM', 'VIEW_SENSITIVE', 'CHANGE_PERMISSION', 'EXPORT_DATA', 'SETTINGS_CHANGE'];

const mockLogs = [
  { id: '1', actor: 'أحمد المطور', action: 'تغيير حالة الشكوى', target: 'WD-2023-8842', time: '2024-05-20 10:30', type: 'UPDATE_COMPLAINT', severity: 'low' },
  { id: '2', actor: 'سارة محمد', action: 'عرض مرفق حساس (هوية)', target: 'C-9902', time: '2024-05-20 10:15', type: 'VIEW_SENSITIVE', severity: 'high' },
  { id: '3', actor: 'النظام', action: 'إغلاق تلقائي للوردية', target: 'Shift-22', time: '2024-05-20 09:00', type: 'SETTINGS_CHANGE', severity: 'medium' },
  { id: '4', actor: 'أحمد المطور', action: 'تعديل صلاحيات موظف', target: 'عمر المختار', time: '2024-05-20 08:45', type: 'CHANGE_PERMISSION', severity: 'critical' },
  { id: '5', actor: 'خالد بن علي', action: 'تصدير تقرير أداء الموظفين', target: 'All Staff Report', time: '2024-05-19 22:30', type: 'EXPORT_DATA', severity: 'medium' },
];

export default function AuditLog() {
  const { t, lang } = useERP();
  const [mounted, setMounted] = useState(false);
  
  // Filter States
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const isRtl = lang === 'ar';

  const filteredLogs = useMemo(() => {
    return mockLogs.filter(log => {
      const matchesSearch = 
        log.actor.toLowerCase().includes(search.toLowerCase()) || 
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.target.toLowerCase().includes(search.toLowerCase());
      
      const matchesType = typeFilter === 'all' || log.type === typeFilter;
      
      const itemDate = new Date(log.time);
      const matchesDateFrom = !dateFrom || itemDate >= new Date(dateFrom);
      const matchesDateTo = !dateTo || itemDate <= new Date(dateTo);

      return matchesSearch && matchesType && matchesDateFrom && matchesDateTo;
    });
  }, [search, typeFilter, dateFrom, dateTo]);

  const handleExport = () => {
    const headers = isRtl 
      ? "المنفذ,الإجراء,الهدف,التاريخ,النوع,المستوى\n"
      : "Actor,Action,Target,Date,Type,Severity\n";
    
    const rows = filteredLogs.map(log => 
      `"${log.actor}","${log.action}","${log.target}",${log.time},${log.type},${log.severity}`
    ).join("\n");
    
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `audit_log_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
    <div className="space-y-4 animate-in fade-in duration-700 pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm transition-colors">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase leading-none mb-1">{t('audit_log')}</h1>
            <p className="text-muted-foreground text-xs font-medium max-w-2xl leading-relaxed">
               {t('audit_description')}
            </p>
          </div>
        </div>
      </div>

      {/* Unified Filters Bar */}
      <div className="bg-card/80 backdrop-blur-md py-1.5 px-3 rounded-xl border border-border shadow-sm transition-colors">
        <div className="flex flex-wrap items-center gap-3">
          
          {/* 1. Search */}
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

          {/* 2. Period Selection Popover */}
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
                  <input 
                    type="date" 
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-muted-foreground">{t('date_to')}</label>
                  <input 
                    type="date" 
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full h-9 px-3 rounded-md border border-input bg-background text-xs font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </PopoverContent>
          </Popover>

          {/* 3. Action Type Filter */}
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

          {/* 4. Export */}
          <Button 
            variant="outline" 
            onClick={handleExport}
            className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>

          {/* 5. Reset */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-md transition-all shrink-0" 
            onClick={handleReset}
          >
            <RotateCcw className="w-4 h-4" />
          </Button>

        </div>
      </div>

      {/* Audit Table */}
      <Card className="border-none shadow-sm overflow-hidden bg-card rounded-2xl border border-border/50 transition-colors flex flex-col min-h-0">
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
              {filteredLogs.length > 0 ? filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20 last:border-0">
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-xs shadow-sm">{log.actor.charAt(0)}</div>
                      <div className="flex flex-col">
                         <span className="text-xs font-black text-foreground">{log.actor}</span>
                         <span className="text-[9px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60">{t('staff_user')}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                     <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary rounded-md uppercase py-1 px-2.5">
                        {t(log.type.toLowerCase() as any)}
                     </Badge>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-bold text-foreground leading-tight">{log.action}</span>
                      <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1 opacity-70">
                         <Activity className="w-3 h-3" /> {log.target}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-[10px] font-mono text-muted-foreground ltr whitespace-nowrap">
                     <div className="flex items-center gap-2">
                        <Clock className="w-3 h-3 text-muted-foreground/50" /> {log.time}
                     </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                     <div className="flex justify-center items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", getSeverityColor(log.severity))} />
                        <span className="text-[9px] font-black uppercase text-muted-foreground/60">{t(log.severity as any)}</span>
                     </div>
                  </td>
                </tr>
              )) : (
                <tr>
                   <td colSpan={5} className="h-48 text-center">
                    <div className="flex flex-col items-center justify-center gap-3 text-muted-foreground/40 italic">
                      <ShieldAlert className="w-12 h-12" />
                      <p className="text-sm font-bold">{isRtl ? 'لا توجد سجلات مطابقة للبحث' : 'No logs matching your search'}</p>
                    </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Compliance Note */}
      <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl flex items-start gap-4 shadow-sm transition-colors">
         <div className="p-2.5 bg-white rounded-xl shadow-sm text-primary shrink-0 border border-border/50">
            <Lock className="w-5 h-5" />
         </div>
         <div className="space-y-1">
            <p className="text-xs font-black uppercase tracking-tight">{t('audit_protocol')}</p>
            <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">
              {t('audit_protocol_desc')}
            </p>
         </div>
      </div>
    </div>
  );
}
