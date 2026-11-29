'use client';

import { useState, useEffect } from 'react';
import { 
  Clock, 
  Save,
  CheckCircle2,
  AlertCircle,
  Timer,
  LayoutGrid,
  History,
  Calendar,
  Settings2,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

type ShiftConfig = {
  id: string;
  nameKey: string;
  start: string;
  end: string;
  active: boolean;
};

export default function ShiftsManagement() {
  const { t, lang, theme } = useERP();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [shiftSystem, setShiftSystem] = useState<'1' | '2' | '3'>('3');
  const [isSaving, setIsSaving] = useState(false);

  const [shifts, setShifts] = useState<ShiftConfig[]>([
    { id: '1', nameKey: 'shift_morning', start: '08:00', end: '16:00', active: true },
    { id: '2', nameKey: 'shift_evening', start: '16:00', end: '00:00', active: true },
    { id: '3', nameKey: 'shift_night', start: '00:00', end: '08:00', active: true },
  ]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({
        title: lang === 'ar' ? 'تم الحفظ' : 'Saved',
        description: lang === 'ar' ? 'تم تحديث نظام الورديات بنجاح' : 'Shift system updated successfully',
      });
    }, 1000);
  };

  const updateShiftTime = (id: string, field: 'start' | 'end', value: string) => {
    setShifts(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  if (!mounted) return null;

  const isRtl = lang === 'ar';

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('shifts')}</h1>
            <p className="text-muted-foreground text-xs font-medium">{t('shifts_desc')}</p>
          </div>
        </div>
        <div className="flex gap-2">
           <Button variant="outline" className="font-bold border-primary/10 h-11 px-6 shadow-sm">
              <Calendar className="w-4 h-4 ml-2" /> {lang === 'ar' ? 'جدول الموظفين' : 'Staff Schedule'}
           </Button>
           <Button className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white" onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Timer className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> {t('save_settings')}</>}
           </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Shift System Configuration */}
        <Card className="lg:col-span-1 border-none shadow-sm bg-card rounded-2xl overflow-hidden">
          <CardHeader className="bg-muted/20 border-b">
             <CardTitle className="text-sm font-black flex items-center gap-2 uppercase tracking-widest">
                <Settings2 className="w-4 h-4 text-primary" /> {t('shift_system')}
             </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
             <RadioGroup value={shiftSystem} onValueChange={(v: any) => setShiftSystem(v)} className="space-y-4">
                <div className={cn("flex items-center space-x-3 space-x-reverse p-4 rounded-xl border transition-all cursor-pointer", shiftSystem === '1' ? 'bg-primary/5 border-primary ring-2 ring-primary/10' : 'bg-muted/10 border-transparent hover:bg-muted/30')}>
                   <RadioGroupItem value="1" id="s1" />
                   <Label htmlFor="s1" className="flex-1 font-bold cursor-pointer">{t('single_shift')}</Label>
                </div>
                <div className={cn("flex items-center space-x-3 space-x-reverse p-4 rounded-xl border transition-all cursor-pointer", shiftSystem === '2' ? 'bg-primary/5 border-primary ring-2 ring-primary/10' : 'bg-muted/10 border-transparent hover:bg-muted/30')}>
                   <RadioGroupItem value="2" id="s2" />
                   <Label htmlFor="s2" className="flex-1 font-bold cursor-pointer">{t('double_shift')}</Label>
                </div>
                <div className={cn("flex items-center space-x-3 space-x-reverse p-4 rounded-xl border transition-all cursor-pointer", shiftSystem === '3' ? 'bg-primary/5 border-primary ring-2 ring-primary/10' : 'bg-muted/10 border-transparent hover:bg-muted/30')}>
                   <RadioGroupItem value="3" id="s3" />
                   <Label htmlFor="s3" className="flex-1 font-bold cursor-pointer">{t('triple_shift')}</Label>
                </div>
             </RadioGroup>
          </CardContent>
        </Card>

        {/* Shift Hours Setup */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {shifts.slice(0, parseInt(shiftSystem)).map((shift) => (
              <Card key={shift.id} className="border-none shadow-sm relative overflow-hidden bg-card rounded-2xl group transition-all hover:shadow-md">
                 <div className="absolute top-0 left-0 w-full h-1.5 bg-premium-gradient opacity-80" />
                 <CardContent className="p-6 space-y-6">
                    <div className="flex justify-between items-center">
                       <Badge className="bg-primary/10 text-primary border-none text-[9px] font-black uppercase px-2 py-1">{t(shift.nameKey as any)}</Badge>
                       <Timer className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('start_time')}</Label>
                          <Input 
                            type="time" 
                            value={shift.start} 
                            onChange={(e) => updateShiftTime(shift.id, 'start', e.target.value)}
                            className="bg-muted/30 border-none font-black text-sm h-11"
                          />
                       </div>
                       <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-muted-foreground">{t('end_time')}</Label>
                          <Input 
                            type="time" 
                            value={shift.end} 
                            onChange={(e) => updateShiftTime(shift.id, 'end', e.target.value)}
                            className="bg-muted/30 border-none font-black text-sm h-11"
                          />
                       </div>
                    </div>

                    <div className="pt-4 border-t border-dashed border-border/50 flex items-center justify-between text-[10px] font-bold text-muted-foreground">
                       <span>{lang === 'ar' ? 'إجمالي الساعات:' : 'Total Hours:'}</span>
                       <span className="text-primary font-black">8 {lang === 'ar' ? 'ساعات' : 'Hrs'}</span>
                    </div>
                 </CardContent>
              </Card>
            ))}
          </div>

          {/* Activity Log - Simulated Staff Movements */}
          <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-card">
            <CardHeader className="bg-muted/10 border-b">
               <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
                  <History className="w-4 h-4 text-primary" /> {lang === 'ar' ? 'سجل المناوبات النشطة' : 'Active Shifts Log'}
               </CardTitle>
            </CardHeader>
            <Table>
              <TableHeader className="bg-muted/20">
                <TableRow className="h-14 border-b-border/30">
                  <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>{t('departments')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>{t('morning_shift')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>{t('login_time')}</TableHead>
                  <TableHead className="text-center font-black uppercase text-[10px]">{t('status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[1, 2, 3].map((i) => (
                  <TableRow key={i} className="hover:bg-muted/10 transition-colors h-16 border-b-border/30 last:border-0">
                    <TableCell>
                      <div className="flex items-center gap-3">
                         <Avatar className="w-9 h-9 rounded-lg">
                           <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">أ</AvatarFallback>
                         </Avatar>
                         <span className="text-xs font-black">أحمد المطور</span>
                      </div>
                    </TableCell>
                    <TableCell><Badge variant="outline" className="text-[9px] font-black bg-blue-50/50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800 text-blue-700 uppercase">IT DEPT</Badge></TableCell>
                    <TableCell className="text-[11px] font-bold text-muted-foreground italic">{t('shift_morning')}</TableCell>
                    <TableCell className="text-xs font-mono text-slate-500">08:02 AM</TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1.5 text-green-600 text-[10px] font-black">
                         <CheckCircle2 className="w-3.5 h-3.5" /> {t('active')}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      </div>
    </div>
  );
}
