'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  Download, 
  RotateCcw, 
  Calendar, 
  Loader2,
  Inbox,
  Terminal,
  Clock,
  Check,
  Zap
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import { format } from 'date-fns';

export default function AuditLog() {
  const { t, lang, userProfile } = useERP();
  const firestore = useFirestore();
  const [mounted, setMounted] = useState(false);
  
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const auditQuery = useMemoFirebase(() => {
    if (!firestore || !userProfile) return null;
    return query(collection(firestore, 'auditLogs'), orderBy('createdAt', 'desc'));
  }, [firestore, userProfile]);

  const { data: rawLogs, isLoading } = useCollection(auditQuery);

  const isRtl = lang === 'ar';

  const filteredLogs = useMemo(() => {
    const combined = rawLogs || [];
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
    });
  }, [rawLogs, search, typeFilter, dateFrom, dateTo]);

  const handleExport = () => {
    if (filteredLogs.length === 0) return;
    const headers = isRtl ? "المنفذ,الإجراء,التاريخ,المستوى\n" : "Actor,Action,Date,Severity\n";
    const rows = filteredLogs.map(log => {
      const timeStr = log.createdAt ? format(log.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : '---';
      return `"${log.actorName}","${log.action}",${timeStr},${log.severity}`;
    }).join("\n");
    const blob = new Blob([`\uFEFF${headers}${rows}`], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `audit_log_${new Date().toISOString().split('T')[0]}.csv`);
    link.click();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-destructive';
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
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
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
            <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary", isRtl ? "right-3" : "left-3")} />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} className={cn("h-10 bg-background border-border/50 focus:ring-4 focus:ring-primary/5 rounded-md text-xs font-bold", isRtl ? "pr-10 pl-4" : "pl-10 pr-4")} placeholder={t('search_audit_placeholder')} />
          </div>
          <Button variant="outline" onClick={handleExport} className="h-10 px-4 gap-2 border-border font-bold text-xs bg-background hover:bg-muted transition-all rounded-md shadow-sm shrink-0">
            <Download className="w-3.5 h-3.5 text-green-600" /> {t('export')}
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-destructive" onClick={() => { setSearch(''); setTypeFilter('all'); setDateFrom(''); setDateTo(''); }}><RotateCcw className="w-4 h-4" /></Button>
        </div>
      </div>

      <Card className="flex-1 border-none shadow-sm overflow-hidden bg-card rounded-2xl border border-border/50 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
          <table className="relative border-separate border-spacing-0 w-full text-sm">
            <thead className="sticky top-0 z-40 bg-muted">
              <tr className="h-14 border-b-border/30">
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('actor')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('action_type')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('details')}</th>
                <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase shadow-[0_1px_0_rgba(0,0,0,0.05)] px-4", isRtl ? "text-right" : "text-left")}>{t('timestamp')}</th>
                <th className="sticky top-0 z-40 bg-muted border-b text-center font-black uppercase text-[10px] px-4 shadow-[0_1px_0_rgba(0,0,0,0.05)]">{t('security_level')}</th>
              </tr>
            </thead>
            <tbody className="bg-card">
              {isLoading ? (
                <tr><td colSpan={5} className="h-48 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-30" /></td></tr>
              ) : filteredLogs.length > 0 ? filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-primary/[0.02] transition-colors h-16 border-b-border/20 last:border-0">
                  <td className="px-4 border-b border-border/30">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-xs">{log.actorName?.charAt(0)}</div>
                      <span className="text-xs font-black text-foreground">{log.actorName}</span>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30">
                     <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary rounded-md uppercase py-1 px-2.5">{log.type}</Badge>
                  </td>
                  <td className="px-4 border-b border-border/30">
                    <div className="flex flex-col gap-0.5 max-w-xs">
                      <span className="text-xs font-bold text-foreground leading-tight truncate">{log.action}</span>
                      <span className="text-[10px] text-muted-foreground font-mono opacity-70 truncate"><Terminal className="w-3 h-3 inline ml-1" /> {log.target}</span>
                    </div>
                  </td>
                  <td className="px-4 border-b border-border/30 text-[10px] font-mono text-muted-foreground ltr whitespace-nowrap">
                     <div className="flex items-center gap-2"><Clock className="w-3 h-3 text-muted-foreground/50" /> {log.createdAt ? format(log.createdAt.toDate(), 'yyyy-MM-dd HH:mm') : '---'}</div>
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
                   <td colSpan={5} className="h-48 text-center text-muted-foreground/40 italic font-bold">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <Inbox className="w-12 h-12" />
                      <p className="text-sm">{isRtl ? 'لا توجد سجلات رقابية حقيقية حالياً' : 'No real audit logs found'}</p>
                    </div>
                   </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="shrink-0 p-4 bg-primary/5 border border-primary/10 rounded-xl flex items-start gap-4 shadow-sm transition-colors">
         <div className="p-2.5 bg-background rounded-lg shadow-sm text-primary shrink-0 border border-border/50"><Zap className="w-5 h-5" /></div>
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