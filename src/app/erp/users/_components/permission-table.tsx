'use client';

import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Checkbox } from "@/components/ui/checkbox";
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';

const featureList = [
  { id: 'dashboard', labelKey: 'dashboard' },
  { id: 'all_complaints', labelKey: 'all_complaints' },
  { id: 'archived_complaints', labelKey: 'archived_complaints' },
  { id: 'my_operations', labelKey: 'my_operations' },
  { id: 'customer_accounts', labelKey: 'customer_accounts' },
  { id: 'login_and_devices', labelKey: 'login_and_devices' },
  { id: 'staff_team', labelKey: 'staff_team' },
  { id: 'shifts', labelKey: 'shifts' },
  { id: 'handover', labelKey: 'handover' },
  { id: 'staff_sessions', labelKey: 'staff_sessions' },
  { id: 'staff_performance', labelKey: 'staff_performance' },
  { id: 'period_comparison', labelKey: 'period_comparison' },
  { id: 'general_settings', labelKey: 'general_settings' },
  { id: 'knowledge_base', labelKey: 'knowledge_base' },
  { id: 'notification_management', labelKey: 'notification_management' },
  { id: 'trash_bin', labelKey: 'trash_bin' },
  { id: 'audit_log', labelKey: 'audit_log' }
];

export function PermissionTable() {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  return (
    <div className="bg-white rounded-2xl border border-primary/5 overflow-hidden shadow-sm">
       <Table>
          <TableHeader className="bg-muted/50">
            <TableRow className="h-14 border-b-border/30">
              <TableHead className={cn("font-black text-[11px] uppercase tracking-widest text-muted-foreground", isRtl ? "text-right" : "text-left")}>{t('feature_interface')}</TableHead>
              <TableHead className="text-center font-black text-[11px] uppercase tracking-widest text-muted-foreground">{t('view')}</TableHead>
              <TableHead className="text-center font-black text-[11px] uppercase tracking-widest text-muted-foreground">{t('create')}</TableHead>
              <TableHead className="text-center font-black text-[11px] uppercase tracking-widest text-muted-foreground">{t('update')}</TableHead>
              <TableHead className="text-center font-black text-[11px] uppercase tracking-widest text-muted-foreground">{t('delete')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {featureList.map((f) => (
              <TableRow key={f.id} className="hover:bg-primary/[0.01] border-b last:border-0 h-14 transition-colors">
                <TableCell className="font-bold text-xs text-foreground/80">{t(f.labelKey as any)}</TableCell>
                <TableCell className="text-center"><Checkbox className="rounded-md border-primary/20 data-[state=checked]:bg-primary" /></TableCell>
                <TableCell className="text-center"><Checkbox className="rounded-md border-primary/20 data-[state=checked]:bg-primary" /></TableCell>
                <TableCell className="text-center"><Checkbox className="rounded-md border-primary/20 data-[state=checked]:bg-primary" /></TableCell>
                <TableCell className="text-center"><Checkbox className="rounded-md border-primary/20 data-[state=checked]:bg-primary" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
       </Table>
    </div>
  );
}
