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
  FileText,
  ImageIcon,
  Paperclip,
  Smartphone,
  MessageCircle,
  Building2,
  Headset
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
  
  // وظيفة جلب أيقونة القناة المناسبة
  const getChannelIcon = (channel?: string) => {
    switch (channel?.toUpperCase()) {
      case 'APP': return <Smartphone className="w-3 h-3 text-primary/40" />;
      case 'WHATSAPP': return <MessageCircle className="w-3 h-3 text-green-500/40" />;
      case 'CALL': return <Headset className="w-3 h-3 text-blue-500/40" />;
      case 'BRANCH': return <Building2 className="w-3 h-3 text-orange-500/40" />;
      default: return <Activity className="w-3 h-3 text-primary/40" />;
    }
  };

  return (
    <div className="lg:col-span-3 flex flex-col gap-4 overflow-y-auto custom-scrollbar h-full">
      
      {/* 1. مرجع البيانات والمرفقات (Reference Data & Attachments) */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden shrink-0">
        <CardHeader className="bg-primary/5 p-3 border-b">
          <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-primary tracking-widest">
            <FileText className="w-3.5 h-3.5" /> {isRtl ? 'مرجع البيانات والمرفقات' : 'Data Reference & Files'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
           {/* Entry Channel Field */}
           <div className="space-y-1.5">
             <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60">{t('entry_channel_label' as any)}</span>
             <div className="text-xs font-bold text-foreground bg-muted/30 p-2.5 rounded-lg border border-border/40 flex items-center gap-2">
                {getChannelIcon(complaint.entryChannel)}
                {t(`channel_${complaint.entryChannel?.toLowerCase()}` as any)}
             </div>
           </div>

           {/* Reference Number Field */}
           <div className="space-y-1.5">
             <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60">{t('reference_info')}</span>
             <div className="text-xs font-bold text-foreground bg-muted/30 p-2.5 rounded-lg border border-border/40 flex items-center gap-2">
                <Paperclip className="w-3 h-3 text-primary/40" />
                {complaint.dynamicFields?.referenceInfo || complaint.referenceNumber}
             </div>
           </div>

           {/* Customer Attachments Section */}
           <div className="space-y-2">
              <span className="text-[9px] font-black text-muted-foreground uppercase opacity-60 flex items-center gap-1.5">
                <ImageIcon className="w-3 h-3" /> {isRtl ? 'مرفقات العميل' : 'Customer Attachments'}
              </span>
              
              {complaint.attachments && complaint.attachments.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {complaint.attachments.map((att: string, idx: number) => (
                    <div 
                      key={idx} 
                      className="group relative aspect-square rounded-lg overflow-hidden border border-border/50 bg-muted/20 cursor-zoom-in hover:border-primary/30 transition-all"
                      onClick={() => window.open(att, '_blank')}
                    >
                      <img 
                        src={att} 
                        alt={`attachment-${idx}`} 
                        className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                         <span className="text-[8px] text-white font-black uppercase">Click to view</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 text-center border-2 border-dashed border-border/40 rounded-lg opacity-40">
                   <p className="text-[9px] font-bold italic">{isRtl ? 'لا توجد مرفقات' : 'No attachments'}</p>
                </div>
              )}
           </div>
        </CardContent>
      </Card>

      {/* 2. معلومات العميل (Customer Profile) */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden shrink-0">
        <CardHeader className="bg-muted/10 p-3 border-b">
          <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
            <UserIcon className="w-3.5 h-3.5 text-primary" /> {t('customer')}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 flex items-center gap-4">
          <div className="relative">
             <Avatar className="h-14 w-14 rounded-xl border-2 border-primary/10 shadow-sm">
                <AvatarImage src={customerProfile?.photoURL || undefined} className="object-cover" />
                <AvatarFallback className="bg-primary/5 text-primary text-xl font-black">
                  {complaint.customerName?.charAt(0)}
                </AvatarFallback>
             </Avatar>
             {customerProfile?.verified && (
                <div className="absolute -bottom-1 -right-1 bg-blue-500 p-0.5 rounded-md border-2 border-card shadow-lg">
                   <Activity className="w-2.5 h-2.5 text-white" />
                </div>
             )}
          </div>
          <div className={cn("flex flex-col min-w-0", isRtl ? "text-right" : "text-left")}>
            <p className="text-sm font-black text-foreground truncate">{complaint.customerName}</p>
            <p className="text-[10px] text-muted-foreground font-bold ltr flex items-center gap-1.5 opacity-70">
              <Phone className="w-2.5 h-2.5 text-primary/40" /> {complaint.customerPhone}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 3. سجل الإجراءات الرقابي الموحد (Unified Event Log) */}
      <Card className="border-none shadow-sm bg-card rounded-xl border border-border/50 overflow-hidden flex flex-col flex-1 min-h-[300px]">
        <CardHeader className="bg-muted/10 p-3 border-b flex flex-row items-center justify-between sticky top-0 z-10">
          <CardTitle className="text-[10px] font-black uppercase flex items-center gap-2 text-muted-foreground tracking-widest">
            <History className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'سجل العمليات والتايم لاين' : 'Timeline & Events'}
          </CardTitle>
          <Badge variant="outline" className="text-[8px] font-black border-none bg-primary/5 text-primary">
            {auditLogs.length}
          </Badge>
        </CardHeader>
        <CardContent className="p-0 overflow-y-auto custom-scrollbar bg-background/20">
          {auditLogs.length > 0 ? (
            auditLogs.slice().reverse().map((log: any, idx: number) => (
              <div key={log.id} className={cn("p-3 flex gap-3 border-b border-border/30 last:border-0 hover:bg-muted/10 transition-colors", idx === 0 && "bg-primary/[0.02]")}>
                <div className="w-8 h-8 rounded-lg bg-background border border-primary/20 flex items-center justify-center shrink-0 shadow-sm">
                  {log.type === 'CREATE' ? <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" /> : <Activity className="w-4 h-4 text-primary" />}
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11.5px] font-black text-foreground leading-tight">
                    {isRtl ? log.descriptionAr : log.descriptionEn}
                  </span>
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground uppercase opacity-70 mt-0.5">
                    <span className="text-primary font-black truncate max-w-[140px] bg-primary/5 px-1.5 py-0.5 rounded">{log.actorName}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5 opacity-40" /> 
                      {log.createdAt ? format(log.createdAt.toDate(), 'HH:mm') : '...'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="p-10 flex flex-col items-center justify-center text-center opacity-30 gap-2">
               <History className="w-8 h-8 text-primary" />
               <p className="text-[9px] font-black uppercase tracking-widest">{isRtl ? 'لا توجد سجلات حالياً' : 'No records'}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
