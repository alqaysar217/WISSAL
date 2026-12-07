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
import { ShieldCheck, Zap } from 'lucide-react';

/**
 * قائمة الميزات الكاملة (18 واجهة) مع تحديد العمليات الممكنة تقنياً لكل واجهة.
 * v: View (عرض)
 * c: Create (إضافة)
 * u: Update (تعديل)
 * d: Delete (حذف)
 */
const featureList = [
  { id: 'dashboard', labelKey: 'dashboard', ops: ['v'] },
  { id: 'all_complaints', labelKey: 'all_complaints', ops: ['v', 'c', 'u', 'd'] },
  { id: 'archived_complaints', labelKey: 'archived_complaints', ops: ['v'] },
  { id: 'my_operations', labelKey: 'my_operations', ops: ['v'] },
  { id: 'staff_notifications', labelKey: 'staff_notifications', ops: ['v', 'u'] },
  { id: 'customer_accounts', labelKey: 'customer_accounts', ops: ['v', 'u', 'd'] },
  { id: 'login_and_devices', labelKey: 'login_and_devices', ops: ['v'] },
  { id: 'staff_team', labelKey: 'staff_team', ops: ['v', 'c', 'u', 'd'] },
  { id: 'shifts', labelKey: 'shifts', ops: ['v', 'c', 'u', 'd'] },
  { id: 'departments_mgmt', labelKey: 'departments_mgmt', ops: ['v', 'c', 'u', 'd'] },
  { id: 'staff_sessions', labelKey: 'staff_sessions', ops: ['v'] },
  { id: 'staff_performance', labelKey: 'staff_performance', ops: ['v'] },
  { id: 'period_comparison', labelKey: 'period_comparison', ops: ['v'] },
  { id: 'general_settings', labelKey: 'general_settings', ops: ['v', 'u'] },
  { id: 'knowledge_base', labelKey: 'knowledge_base', ops: ['v', 'c', 'u', 'd'] },
  { id: 'notification_management', labelKey: 'notification_management', ops: ['v', 'c', 'u'] },
  { id: 'trash_bin', labelKey: 'trash_bin', ops: ['v', 'u', 'd'] },
  { id: 'audit_log', labelKey: 'audit_log', ops: ['v'] }
];

interface PermissionTableProps {
  permissions: Record<string, boolean>;
  setPermissions: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

export function PermissionTable({ permissions, setPermissions }: PermissionTableProps) {
  const { t, lang } = useERP();
  const isRtl = lang === 'ar';

  const toggleAll = (checked: boolean) => {
    const next: Record<string, boolean> = {};
    featureList.forEach(f => {
      f.ops.forEach(op => {
        next[`${f.id}-${op}`] = checked;
      });
    });
    setPermissions(next);
  };

  const toggleCol = (op: string, checked: boolean) => {
    const next = { ...permissions };
    featureList.forEach(f => {
      if (f.ops.includes(op)) {
        next[`${f.id}-${op}`] = checked;
      }
    });
    setPermissions(next);
  };

  const toggleRow = (feature: any, checked: boolean) => {
    const next = { ...permissions };
    feature.ops.forEach((op: string) => {
      next[`${feature.id}-${op}`] = checked;
    });
    setPermissions(next);
  };

  const handleCheck = (key: string, checked: boolean) => {
    setPermissions(prev => ({ ...prev, [key]: checked }));
  };

  return (
    <div className="space-y-4">
       <div className="bg-primary/5 border border-primary/10 p-5 rounded-xl flex items-center justify-between group hover:bg-primary/10 transition-all shadow-sm">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-xl bg-background shadow-sm flex items-center justify-center text-primary group-hover:scale-110 transition-transform duration-300 border border-primary/5">
                <ShieldCheck className="w-6 h-6" />
             </div>
             <div className="flex flex-col gap-0.5">
                <span className="text-sm font-black uppercase tracking-tight">{t('grant_full_access')}</span>
                <span className="text-[10px] text-muted-foreground font-medium">{t('grant_full_access_desc')}</span>
             </div>
          </div>
          <Checkbox 
            className="h-6 w-6 rounded-md border-primary/20 data-[state=checked]:bg-primary transition-all scale-110" 
            onCheckedChange={(checked) => toggleAll(!!checked)}
          />
       </div>

       <div className="bg-background dark:bg-card border border-border/50 rounded-2xl overflow-hidden shadow-sm transition-colors">
          <Table>
             <TableHeader className="bg-muted/30">
               <TableRow className="h-16 border-b-border/30">
                 <TableHead className={cn("font-black text-[11px] uppercase tracking-widest text-muted-foreground min-w-[200px]", isRtl ? "text-right" : "text-left")}>
                   {t('feature_interface')}
                 </TableHead>
                 
                 {[
                   { key: 'v', label: 'perm_view' },
                   { key: 'c', label: 'perm_create' },
                   { key: 'u', label: 'perm_update' },
                   { key: 'd', label: 'perm_delete' }
                 ].map((op) => (
                   <TableHead key={op.key} className="p-0 w-24 text-center">
                     <div className="flex flex-col items-center justify-center gap-2 w-full">
                        <span className="font-black text-[10px] uppercase tracking-widest text-muted-foreground h-4 flex items-center justify-center">{t(op.label as any)}</span>
                        <Checkbox 
                          className="h-4 w-4 rounded-sm border-primary/20 shadow-none" 
                          onCheckedChange={(checked) => toggleCol(op.key, !!checked)}
                        />
                     </div>
                   </TableHead>
                 ))}
                 
                 <TableHead className="p-0 w-24 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 w-full">
                       <span className="font-black text-[10px] uppercase tracking-widest text-primary/60 h-4 flex items-center justify-center">{t('perm_all')}</span>
                       <Zap className="w-3.5 h-3.5 text-primary/30" />
                    </div>
                 </TableHead>
               </TableRow>
             </TableHeader>
             <TableBody>
               {featureList.map((f) => (
                 <TableRow key={f.id} className="hover:bg-primary/[0.01] border-b border-border/20 last:border-0 h-14 transition-colors">
                   <TableCell className="font-bold text-xs text-foreground/80 py-4">{t(f.labelKey as any)}</TableCell>
                   
                   {['v', 'c', 'u', 'd'].map((op) => (
                     <TableCell key={op} className="p-0 w-24 text-center">
                       <div className="flex justify-center items-center h-full w-full">
                          {f.ops.includes(op) ? (
                            <Checkbox 
                              className="h-4 w-4 rounded-md border-primary/20 data-[state=checked]:bg-primary shadow-none" 
                              checked={permissions[`${f.id}-${op}`] || false}
                              onCheckedChange={(checked) => handleCheck(`${f.id}-${op}`, !!checked)}
                            />
                          ) : (
                            <div className="w-4 h-4 rounded-full bg-muted/20 border border-border/30 opacity-20" />
                          )}
                       </div>
                     </TableCell>
                   ))}

                   <TableCell className="p-0 w-24 text-center">
                      <div className="flex justify-center items-center h-full w-full">
                        <Checkbox 
                          className="h-4 w-4 rounded-md border-primary/10 bg-muted/40 shadow-none" 
                          onCheckedChange={(checked) => toggleRow(f, !!checked)}
                        />
                      </div>
                   </TableCell>
                 </TableRow>
               ))}
             </TableBody>
          </Table>
       </div>
    </div>
  );
}
