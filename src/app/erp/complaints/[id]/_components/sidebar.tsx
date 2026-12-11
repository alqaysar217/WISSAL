'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  User as UserIcon, 
  Phone, 
  History, 
  Activity, 
  Clock, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Complaint, UserProfile } from '@/lib/types/wissal';

interface SidebarProps {
  complaint: Complaint;
  customerProfile?: UserProfile;
  auditLogs: any[];
  t: any;
  isRtl: boolean;
}

export function ComplaintSidebar({ complaint, customerProfile, auditLogs, t, isRtl }: SidebarProps) {
  return (
    <div className="lg:col-span-3 overflow-y-auto custom-scrollbar space-y-4">
      {/* Customer Info Card */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
        <CardHeader className="bg-muted/10 p-3 border-b">
          <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
            <UserIcon className="w-3.5 h-3.5 text-primary" /> {t('customer')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex items-center gap-4">
          <Avatar className="h-14 w-14 rounded-xl border-2 border-primary/10 shadow-sm">
            <AvatarImage src={customerProfile?.photoURL || undefined} className="object-cover" />
            <AvatarFallback className="bg-primary/5 text-primary text-xl font-black">
              {complaint.customerName?.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className={cn("flex flex-col min-w-0", isRtl ? "text-right" : "text-left")}>
            <p className="text-sm font-black text-foreground truncate">{complaint.customerName}</p>
            <p className="text-[10px] text-muted-foreground font-bold ltr flex items-center gap-1.5">
              <Phone className="w-2.5 h-2.5" /> {complaint.customerPhone}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Audit Log Card */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden flex flex-col max-h-[500px]">
        <CardHeader className="bg-muted/10 p-3 border-b flex flex-row items-center justify-between">
          <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
            <History className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'سجل الإجراءات الرقابي' : 'Action Log'}
          </CardTitle>
          <Badge variant="outline" className="text-[8px] font-black border-none bg-primary/5 text-primary">
            {auditLogs.length}
          </Badge>
        </CardHeader>
        <CardContent className="p-0 overflow-y-auto custom-scrollbar bg-background/20">
          {auditLogs.slice().reverse().map((log: any, idx: number) => (
            <div key={log.id} className={cn("p-3 flex gap-3 border-b border-border/30 last:border-0 hover:bg-muted/10 transition-colors", idx === 0 && "bg-primary/[0.02]")}>
              <div className="w-7 h-7 rounded-md bg-background border border-primary/20 flex items-center justify-center shrink-0 shadow-sm">
                <Activity className="w-3.5 h-3.5 text-primary" />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[10px] font-black text-foreground leading-tight">
                  {isRtl ? log.descriptionAr : log.descriptionEn}
                </span>
                <div className="flex items-center gap-1.5 text-[8px] font-bold text-muted-foreground uppercase opacity-60">
                  <span className="truncate max-w-[80px]">{log.actorName}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" /> 
                    {log.createdAt ? format(log.createdAt.toDate(), 'HH:mm') : '...'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Problem Reference Card */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden">
        <CardHeader className="bg-muted/10 p-3 border-b">
          <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
            <FileText className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'مرجع البيانات' : 'Reference Data'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
           <div className="space-y-1">
             <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60">{t('reference_info')}</span>
             <p className="text-xs font-bold text-foreground bg-muted/30 p-2 rounded-md border border-border/40">
               {complaint.dynamicFields?.referenceInfo || '---'}
             </p>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
