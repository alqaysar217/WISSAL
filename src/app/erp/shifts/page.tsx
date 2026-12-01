'use client';

import { useState, useEffect } from 'react';
import { 
  Clock, 
  Save,
  CheckCircle2,
  Timer,
  Plus,
  UserPlus,
  Users,
  MoreVertical,
  Trash2,
  Edit,
  History,
  ArrowRight,
  Search,
  Loader2,
  Phone,
  Calendar,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ShiftConfig = {
  id: string;
  nameKey: string;
  start: string;
  end: string;
  staffCount: number;
};

const mockStaff = [
  { name: 'أحمد المطور', nameEn: 'Ahmed Dev', phone: '777111222', dept: 'it' },
  { name: 'سارة محمد', nameEn: 'Sarah Mohamed', phone: '777333444', dept: 'customer_service' },
  { name: 'عمر المختار', nameEn: 'Omar Mukhtar', phone: '777555666', dept: 'transfers' },
  { name: 'خالد بن علي', nameEn: 'Khaled Bin Ali', phone: '770111222', dept: 'finance' },
];

export default function ShiftsManagement() {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  
  const isRtl = lang === 'ar';

  // State for Shifts
  const [shifts, setShifts] = useState<ShiftConfig[]>([
    { id: '1', nameKey: 'morning_shift', start: '08:00', end: '16:00', staffCount: 12 },
    { id: '2', nameKey: 'evening_shift', start: '16:00', end: '00:00', staffCount: 8 },
  ]);

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [newShiftName, setNewShiftName] = useState('');
  const [newShiftStart, setNewShiftStart] = useState('08:00');
  const [newShiftEnd, setNewShiftEnd] = useState('16:00');

  const [selectedStaff, setSelectedStaff] = useState('');
  const [selectedShiftId, setSelectedShiftId] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAddShift = () => {
    const newShift: ShiftConfig = {
      id: Date.now().toString(),
      nameKey: newShiftName,
      start: newShiftStart,
      end: newShiftEnd,
      staffCount: 0
    };
    setShifts(prev => [...prev, newShift]);
    setIsAddOpen(false);
    setNewShiftName('');
    toast({
      title: t('save'),
      description: isRtl ? 'تمت إضافة الوردية الجديدة بنجاح' : 'New shift added successfully',
    });
  };

  const handleAssignStaff = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setIsAssignOpen(false);
      toast({
        title: t('save'),
        description: isRtl ? 'تم جدولة الموظف بنجاح' : 'Staff scheduled successfully',
      });
    }, 1000);
  };

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
            <Clock className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight uppercase">{t('shifts')}</h1>
            <p className="text-muted-foreground text-xs font-medium max-w-lg leading-relaxed">
              {t('shifts_desc')}
            </p>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
           <Button variant="outline" className="flex-1 md:flex-none font-bold border-primary/10 h-11 px-6 shadow-sm gap-2 bg-card hover:bg-muted" onClick={() => setIsAssignOpen(true)}>
              <UserPlus className="w-4 h-4" /> {t('assign_staff_to_shift')}
           </Button>
           <Button className="flex-1 md:flex-none bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white" onClick={() => setIsAddOpen(true)}>
              <Plus className="w-4 h-4" /> {t('add_new_shift')}
           </Button>
        </div>
      </div>

      {/* Horizontal List for Shifts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {shifts.map((shift) => (
          <Card key={shift.id} className="border-none shadow-sm relative overflow-hidden bg-card rounded-xl group transition-all hover:shadow-md border border-border/50">
             <div className="absolute top-0 left-0 w-full h-1 bg-premium-gradient opacity-60" />
             <CardContent className="p-4 flex items-center justify-between gap-4">
                {/* Info Section: Name & Time */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                   <div className="w-12 h-12 rounded-lg bg-primary/5 flex items-center justify-center text-primary shrink-0 transition-transform group-hover:scale-110">
                      <Clock className="w-6 h-6" />
                   </div>
                   <div className="flex flex-col gap-0.5 min-w-0">
                      <h3 className="text-sm font-black text-foreground truncate">
                        {t(shift.nameKey as any)}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase tracking-tighter">
                         <Timer className="w-3.5 h-3.5 text-primary/60" /> {shift.start} - {shift.end}
                      </div>
                   </div>
                </div>
                
                {/* Count Badge */}
                <Badge variant="secondary" className="bg-primary/5 text-primary border-none text-[10px] font-black px-4 py-2 flex items-center gap-2 shrink-0 rounded-lg">
                   <Users className="w-4 h-4" /> {shift.staffCount}
                </Badge>

                {/* Quick Actions */}
                <div className={cn("flex items-center gap-1 shrink-0", isRtl ? "border-r pr-2 ml-0" : "border-l pl-2 mr-0", "border-border/50")}>
                   <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-primary rounded-md transition-colors">
                      <Edit className="w-4 h-4" />
                   </Button>
                   <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-9 w-9 text-muted-foreground hover:text-destructive rounded-md transition-colors" 
                      onClick={() => setShifts(prev => prev.filter(s => s.id !== shift.id))}
                    >
                      <Trash2 className="w-4 h-4" />
                   </Button>
                </div>
             </CardContent>
          </Card>
        ))}
      </div>

      {/* Activity Log - Staff Currently in Shifts */}
      <div className="space-y-4 pt-4">
         <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground tracking-widest">
            <History className="w-4.5 h-4.5 text-primary" /> {t('shift_activity_log')}
         </h2>
         <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-card border border-border/50">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="h-14 border-b-border/30 hover:bg-transparent">
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('staff_member')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('departments')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('shift_name')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('login_time')}</TableHead>
                  <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{t('status')}</TableHead>
                  <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{t('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { name: 'أحمد المطور', nameEn: 'Ahmed Dev', phone: '777111222', dept: 'it', shift: t('morning_shift'), time: '08:02 AM', status: 'active' },
                  { name: 'سارة محمد', nameEn: 'Sarah Mohamed', phone: '777333444', dept: 'customer_service', shift: t('morning_shift'), time: '07:55 AM', status: 'active' },
                  { name: 'عمر المختار', nameEn: 'Omar Mukhtar', phone: '777555666', dept: 'transfers', shift: t('evening_shift'), time: '---', status: 'scheduled' },
                ].map((item, i) => (
                  <TableRow key={i} className="hover:bg-muted/5 transition-colors h-16 border-b-border/20 last:border-0">
                    <TableCell>
                      <div className="flex items-center gap-3">
                         <Avatar className="w-10 h-10 rounded-md shadow-sm">
                           <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{isRtl ? item.name.charAt(0) : item.nameEn.charAt(0)}</AvatarFallback>
                         </Avatar>
                         <div className="flex flex-col">
                            <span className="text-xs font-black text-foreground">{isRtl ? item.name : item.nameEn}</span>
                            <span className="text-[9px] text-muted-foreground font-bold ltr flex items-center gap-1 opacity-70">
                               <Phone className="w-2.5 h-2.5" /> {item.phone}
                            </span>
                         </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[9px] font-bold border-none bg-muted/40 text-muted-foreground px-2 py-1 uppercase tracking-tighter">
                        {t(item.dept as any)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[11px] font-bold text-muted-foreground uppercase">{item.shift}</TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground ltr">{item.time}</TableCell>
                    <TableCell className="text-center">
                      <div className={cn(
                        "flex items-center justify-center gap-1.5 text-[10px] font-black uppercase tracking-tight",
                        item.status === 'active' ? "text-green-600" : "text-blue-500"
                      )}>
                         {item.status === 'active' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Calendar className="w-3.5 h-3.5" />}
                         {t(item.status as any)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted transition-colors rounded-md text-muted-foreground">
                              <MoreVertical className="w-4 h-4" />
                           </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-border bg-card shadow-2xl rounded-xl p-1.5">
                           <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg hover:bg-primary/5 transition-colors">
                              <Edit className="w-4 h-4 text-blue-500" /> 
                              {t('edit')}
                           </DropdownMenuItem>
                           <DropdownMenuItem className="gap-2 text-xs py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5 transition-colors">
                              <Trash2 className="w-4 h-4" /> 
                              {t('delete')}
                           </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
         </Card>
      </div>

      {/* Dialog: Add New Shift */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-xl font-black uppercase tracking-tight">{t('add_new_shift')}</DialogTitle>
                 <DialogDescription className="text-white/70 font-medium">
                   {isRtl ? 'تحديد مسمى وفترة الوردية الجديدة المعتمدة في النظام' : 'Define new shift name and approved period'}
                 </DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-6 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('shift_name')}</Label>
                 <Input 
                   value={newShiftName} 
                   onChange={e => setNewShiftName(e.target.value)} 
                   placeholder={isRtl ? 'مثلاً: وردية الطوارئ' : 'e.g. Emergency Shift'} 
                   className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl focus:bg-background transition-all"
                 />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('start_time')}</Label>
                    <Input type="time" value={newShiftStart} onChange={e => setNewShiftStart(e.target.value)} className="h-12 font-black bg-muted/20 border-none rounded-xl focus:bg-background transition-all text-center" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('end_time')}</Label>
                    <Input type="time" value={newShiftEnd} onChange={e => setNewShiftEnd(e.target.value)} className="h-12 font-black bg-muted/20 border-none rounded-xl focus:bg-background transition-all text-center" />
                 </div>
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 dark:bg-card/80 border-t gap-3 shrink-0 flex flex-row justify-end">
              <Button variant="ghost" onClick={() => setIsAddOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl hover:bg-muted/50 transition-all">{t('cancel')}</Button>
              <Button className="bg-premium-gradient px-10 font-black border-none shadow-lg shadow-primary/20 h-11 text-xs text-white rounded-xl active:scale-95 transition-all" onClick={handleAddShift} disabled={!newShiftName}>
                 {t('save')}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Assign Staff to Shift */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="max-w-md rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-premium-gradient p-6 text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-xl font-black uppercase tracking-tight">{t('assign_staff_to_shift')}</DialogTitle>
                 <DialogDescription className="text-white/70 font-medium">
                   {isRtl ? 'إسناد الموظف لفترة مناوبة محددة لضمان استمرارية الخدمة' : 'Assign staff to a specific shift to ensure service continuity'}
                 </DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-6 space-y-6">
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_staff')}</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs bg-muted/20 border-primary/5 rounded-xl shadow-sm hover:bg-background transition-all px-4">
                          {selectedStaff || t('select_staff')}
                          <Search className="w-4 h-4 opacity-40" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                       <div className="p-2 border-b bg-muted/10 mb-1">
                          <Input className="h-8 text-[11px] font-bold rounded-lg border-none bg-muted/20" placeholder={t('search_placeholder')} />
                       </div>
                       <div className="max-h-60 overflow-y-auto custom-scrollbar">
                          {mockStaff.map(s => (
                            <button key={s.name} onClick={() => setSelectedStaff(isRtl ? s.name : s.nameEn)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", (selectedStaff === s.name || selectedStaff === s.nameEn) && "text-primary bg-primary/5")}>
                               <span>{isRtl ? s.name : s.nameEn}</span>
                               <span className="text-[9px] text-muted-foreground opacity-60 uppercase tracking-tighter">({t(s.dept as any)})</span>
                            </button>
                          ))}
                       </div>
                    </PopoverContent>
                 </Popover>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_shift')}</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs bg-muted/20 border-primary/5 rounded-xl shadow-sm hover:bg-background transition-all px-4">
                          {selectedShiftId ? t(shifts.find(s => s.id === selectedShiftId)?.nameKey as any) : t('select_shift')}
                          <Clock className="w-4 h-4 opacity-40" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                       <div className="max-h-60 overflow-y-auto custom-scrollbar">
                          {shifts.map(s => (
                            <button key={s.id} onClick={() => setSelectedShiftId(s.id)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", selectedShiftId === s.id && "text-primary bg-primary/5")}>
                               <span>{t(s.nameKey as any)}</span>
                               <span className="text-[9px] text-muted-foreground opacity-60 font-mono tracking-tighter">({s.start} - {s.end})</span>
                            </button>
                          ))}
                       </div>
                    </PopoverContent>
                 </Popover>
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 dark:bg-card/80 border-t gap-3 shrink-0 flex flex-row justify-end">
              <Button variant="ghost" onClick={() => setIsAssignOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl hover:bg-muted/50 transition-all">{t('cancel')}</Button>
              <Button className="bg-premium-gradient px-10 font-black border-none shadow-lg shadow-primary/20 h-11 text-xs text-white rounded-xl active:scale-95 transition-all" onClick={handleAssignStaff} disabled={!selectedStaff || !selectedShiftId || isSaving}>
                 {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : t('save_and_complete')}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
