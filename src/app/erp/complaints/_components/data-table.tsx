
'use client';

import { MoreHorizontal, User, Clock, Calendar as CalendarIcon, ChevronLeft, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import { useUser } from '@/firebase';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { format } from 'date-fns';

interface DataTableProps {
  data: any[];
  isLoading?: boolean;
}

export function DataTable({ data, isLoading }: DataTableProps) {
  const { t, lang } = useERP();
  const { user } = useUser();
  const isRtl = lang === 'ar';
  const alignment = isRtl ? 'text-right' : 'text-left';

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-card rounded-md border border-dashed border-border min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
           <Clock className="w-8 h-8 text-primary/30 animate-pulse" />
           <span className="text-xs font-bold text-muted-foreground tracking-widest uppercase">{t('loading')}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border shadow-sm overflow-hidden transition-colors flex flex-col flex-1 min-h-0 rounded-md">
      {/* حاوية الجدول مع تمرير داخلي ورأس ثابت حقيقي */}
      <div className="flex-1 overflow-y-auto relative custom-scrollbar scroll-smooth">
        <table className="relative border-separate border-spacing-0 w-full text-sm">
          <thead className="sticky top-0 z-40">
            <tr className="bg-muted">
              {/* تم تثبيت الخلفية لتكون معتمة ومنع التداخل البصري */}
              <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 h-12 shadow-[0_1px_0_rgba(0,0,0,0.05)]", alignment)}>
                {t('reference')}
              </th>
              <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 h-12 shadow-[0_1px_0_rgba(0,0,0,0.05)]", alignment)}>
                {t('customer')}
              </th>
              <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 h-12 shadow-[0_1px_0_rgba(0,0,0,0.05)]", alignment)}>
                {t('status')}
              </th>
              <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 h-12 shadow-[0_1px_0_rgba(0,0,0,0.05)]", alignment)}>
                {t('priority')}
              </th>
              <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 h-12 shadow-[0_1px_0_rgba(0,0,0,0.05)]", alignment)}>
                {t('assignee')}
              </th>
              <th className={cn("sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 h-12 shadow-[0_1px_0_rgba(0,0,0,0.05)]", alignment)}>
                {t('date')}
              </th>
              <th className="sticky top-0 z-40 bg-muted border-b font-black text-[10px] uppercase tracking-widest px-4 py-4 h-12 shadow-[0_1px_0_rgba(0,0,0,0.05)] w-16 text-center">
                {t('actions')}
              </th>
            </tr>
          </thead>
          <tbody className="bg-card">
            {data.length > 0 ? (
              data.map((comp) => {
                const isMe = comp.assignedTo === user?.uid;
                
                return (
                  <tr key={comp.id} className="hover:bg-primary/[0.02] transition-colors border-b-border/50 h-14">
                    <td className={cn("px-4 border-b border-border/30", alignment)}>
                      <Link href={`/erp/complaints/${comp.id}`} className="flex flex-col group">
                        <span className="text-[12px] font-black text-primary uppercase tracking-tighter hover:underline decoration-2 underline-offset-4">{comp.referenceNumber}</span>
                      </Link>
                    </td>
                    <td className={cn("px-4 border-b border-border/30", alignment)}>
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded bg-muted flex items-center justify-center text-primary/40">
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[11px] font-black text-foreground">{comp.customerName}</span>
                          <span className="text-[8px] text-muted-foreground font-bold ltr opacity-70">{comp.customerPhone}</span>
                        </div>
                      </div>
                    </td>
                    <td className={cn("px-4 border-b border-border/30", alignment)}>
                      <Badge variant="outline" className={cn(
                        "rounded-md border-none text-[8px] font-black py-1 px-2.5 uppercase tracking-wider",
                        getStatusStyles(comp.status)
                      )}>
                        {t(('status_' + comp.status.toLowerCase()) as any)}
                      </Badge>
                    </td>
                    <td className={cn("px-4 border-b border-border/30", alignment)}>
                       <div className="flex items-center gap-2">
                         <div className={cn("w-2 h-2 rounded-full", 
                           comp.priority === 'CRITICAL' ? "bg-destructive animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" : 
                           comp.priority === 'HIGH' ? "bg-orange-500" : "bg-blue-400"
                         )} />
                         <span className="text-[9px] font-black uppercase tracking-tight">{t(comp.priority.toLowerCase() as any)}</span>
                       </div>
                    </td>
                    <td className={cn("px-4 border-b border-border/30", alignment)}>
                       {comp.assignedTo ? (
                         <div className="flex items-center gap-2">
                            {isMe ? (
                              <Badge className="bg-green-600/10 text-green-600 border-none font-black text-[9px] px-2 py-0.5 rounded-md gap-1">
                                <UserCheck className="w-3 h-3" /> {t('you')}
                              </Badge>
                            ) : (
                              <div className="flex flex-col">
                                <span className="text-[11px] font-bold text-foreground/80">{comp.assignedToName || t('staff_member_label')}</span>
                                <span className="text-[8px] font-bold text-muted-foreground uppercase opacity-60">Team Member</span>
                              </div>
                            )}
                         </div>
                       ) : (
                         <span className="text-[10px] font-bold text-muted-foreground/40 italic">{t('not_assigned')}</span>
                       )}
                    </td>
                    <td className={cn("font-mono text-[10px] text-muted-foreground px-4 border-b border-border/30", alignment)}>
                      {comp.createdAt ? format(comp.createdAt.toDate(), 'yyyy-MM-dd') : '...'}
                    </td>
                    <td className="text-center px-4 border-b border-border/30">
                       <Link href={`/erp/complaints/${comp.id}`}>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted group">
                            <ChevronLeft className={cn("w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-all", !isRtl && "rotate-180")} />
                          </Button>
                       </Link>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={7} className="h-48 text-center text-muted-foreground font-bold italic opacity-40">
                  <div className="flex flex-col items-center gap-2">
                    <Clock className="w-8 h-8 opacity-20" />
                    <span>{isRtl ? 'لا توجد بلاغات مسجلة حالياً...' : 'No complaints found...'}</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function getStatusStyles(status: string) {
  switch (status) {
    case 'NEW': return 'bg-purple-500/10 text-purple-600';
    case 'IN_REVIEW': 
    case 'IN_PROGRESS': return 'bg-blue-500/10 text-blue-600';
    case 'SOLVED': return 'bg-green-500/10 text-green-600';
    case 'CLOSED': return 'bg-slate-500/10 text-slate-600';
    case 'CANCELLED': return 'bg-orange-500/10 text-orange-600';
    case 'DELETED_BY_CUSTOMER': return 'bg-red-500/10 text-red-600';
    default: return 'bg-muted text-muted-foreground';
  }
}
