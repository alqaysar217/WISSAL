'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  Clock, 
  Save,
  CheckCircle2,
  Timer,
  Calendar,
  Settings2,
  Plus,
  UserPlus,
  Users,
  MoreVertical,
  Trash2,
  Edit,
  History,
  ArrowRight,
  Search,
  Check,
  Loader2,
  Phone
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
  DialogTrigger,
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
  { name: 'أحمد المطور', dept: 'it' },
  { name: 'سارة محمد', dept: 'customer_service' },
  { name: 'عمر المختار', dept: 'transfers' },
  { name: 'خالد بن علي', dept: 'finance' },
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
    { id: '3', nameKey: 'night_shift', start: '00:00', end: '08:00', staffCount: 4 },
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
      nameKey: newShiftName, // Custom names are used directly
      start: newShiftStart,
      end: newShiftEnd,
      staffCount: 0
    };
    setShifts(prev => [...prev, newShift]);
    setIsAddOpen(false);
    setNewShiftName('');
    toast({
      title: t('save' as any),
      description: isRtl ? 'تمت إضافة الوردية الجديدة بنجاح' : 'New shift added successfully',
    });
  };

  const handleAssignStaff = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setIsAssignOpen(false);
      toast({
        title: t('save' as any),
        description: isRtl ? 'تم جدولة الموظف بنجاح' : 'Staff scheduled successfully',
      });
    }, 1000);
  };

  if (!mounted) return null;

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
           <Button variant="outline" className="font-bold border-primary/10 h-11 px-6 shadow-sm gap-2" onClick={() => setIsAssignOpen(true)}>
              <UserPlus className="w-4 h-4" /> {t('assign_staff_to_shift')}
           </Button>
           <Button className="bg-premium-gradient border-none font-black gap-2 h-11 px-8 shadow-xl shadow-primary/20 text-white" onClick={() => setIsAddOpen(true)}>
              <Plus className="w-4 h-4" /> {t('add_new_shift')}
           </Button>
        </div>
      </div>

      {/* Shifts Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shifts.map((shift) => (
          <Card key={shift.id} className="border-none shadow-sm relative overflow-hidden bg-card rounded-2xl group transition-all hover:shadow-md border border-border/50">
             <div className="absolute top-0 left-0 w-full h-1.5 bg-premium-gradient opacity-80" />
             <CardContent className="p-6 space-y-6">
                <div className="flex justify-between items-start">
                   <div className="space-y-1">
                      <h3 className="text-sm font-black text-foreground">
                        {t(shift.nameKey as any) !== shift.nameKey ? t(shift.nameKey as any) : shift.nameKey}
                      </h3>
                      <p className="text-[10px] text-muted-foreground font-bold flex items-center gap-1.5 uppercase tracking-tighter">
                         <Timer className="w-3.5 h-3.5 text-primary" /> {shift.start} - {shift.end}
                      </p>
                   </div>
                   <Badge variant="outline" className="bg-primary/5 text-primary border-none text-[9px] font-black uppercase px-2 py-1 gap-1.5">
                      <Users className="w-3.5 h-3.5" /> {shift.staffCount}
                   </Badge>
                </div>
                
                <div className="pt-4 border-t border-dashed border-border/50 flex items-center justify-between">
                   <Button variant="ghost" size="sm" className="h-8 text-[10px] font-black text-muted-foreground hover:text-primary gap-1.5">
                      <Edit className="w-3.5 h-3.5" /> {t('edit')}
                   </Button>
                   <Button variant="ghost" size="sm" className="h-8 text-[10px] font-black text-muted-foreground hover:text-destructive gap-1.5" onClick={() => setShifts(prev => prev.filter(s => s.id !== shift.id))}>
                      <Trash2 className="w-3.5 h-3.5" /> {t('delete')}
                   </Button>
                </div>
             </CardContent>
          </Card>
        ))}
        {/* Placeholder Empty Card */}
        <button onClick={() => setIsAddOpen(true)} className="border-2 border-dashed border-muted rounded-2xl p-6 flex flex-col items-center justify-center gap-3 text-muted-foreground hover:border-primary/40 hover:text-primary transition-all group min-h-[160px]">
           <Plus className="w-8 h-8 group-hover:scale-110 transition-transform" />
           <span className="text-xs font-black uppercase">{t('add_new_shift')}</span>
        </button>
      </div>

      {/* Activity Log - Staff Currently in Shifts */}
      <div className="space-y-4">
         <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground">
            <History className="w-4 h-4 text-primary" /> {t('shift_activity_log')}
         </h2>
         <Card className="border-none shadow-sm rounded-2xl overflow-hidden bg-card">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="h-14 border-b-border/30">
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('customer')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('departments')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('shift_name')}</TableHead>
                  <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('login_time')}</TableHead>
                  <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{t('status')}</TableHead>
                  <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{t('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { name: 'أحمد المطور', phone: '777111222', dept: 'it', shift: t('morning_shift'), time: '08:02 AM', status: 'active' },
                  { name: 'سارة محمد', phone: '777333444', dept: 'customer_service', shift: t('morning_shift'), time: '07:55 AM', status: 'active' },
                  { name: 'عمر المختار', phone: '777555666', dept: 'transfers', shift: t('evening_shift'), time: '---', status: 'scheduled' },
                ].map((item, i) => (
                  <TableRow key={i} className="hover:bg-muted/10 transition-colors h-16 border-b-border/30 last:border-0">
                    <TableCell>
                      <div className="flex items-center gap-3">
                         <Avatar className="w-10 h-10 rounded-md">
                           <AvatarFallback className="bg-primary/5 text-primary text-xs font-black">{item.name.charAt(0)}</AvatarFallback>
                         </Avatar>
                         <div className="flex flex-col">
                            <span className="text-xs font-black">{item.name}</span>
                            <span className="text-[9px] text-muted-foreground font-bold ltr flex items-center gap-1 opacity-70">
                               <Phone className="w-2.5 h-2.5" /> {item.phone}
                            </span>
                         </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-[9px] font-bold border-none bg-muted/40 text-muted-foreground px-2 py-1 uppercase">
                        {t(item.dept as any)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-[11px] font-bold text-muted-foreground">{item.shift}</TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground ltr">{item.time}</TableCell>
                    <TableCell className="text-center">
                      <div className={cn(
                        "flex items-center justify-center gap-1.5 text-[10px] font-black uppercase",
                        item.status === 'active' ? "text-green-600" : "text-blue-400"
                      )}>
                         {item.status === 'active' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Timer className="w-3.5 h-3.5" />}
                         {t(item.status as any)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                           <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted transition-colors rounded-md">
                              <MoreVertical className="w-4 h-4 text-muted-foreground" />
                           </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5">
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
        <DialogContent className="max-w-md rounded-xl border-none shadow-2xl p-0 overflow-hidden bg-card">
           <div className="bg-premium-gradient p-6 text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-xl font-black">{t('add_new_shift')}</DialogTitle>
                 <DialogDescription className="text-white/70 font-medium">{isRtl ? 'حدد مسمى وفترة الوردية الجديدة' : 'Define new shift name and period'}</DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-6 space-y-5" dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('shift_name')}</Label>
                 <Input 
                   value={newShiftName} 
                   onChange={e => setNewShiftName(e.target.value)} 
                   placeholder={isRtl ? 'مثلاً: وردية الطوارئ' : 'e.g. Emergency Shift'} 
                   className="h-11 font-bold bg-muted/30 border-primary/5 rounded-lg"
                 />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('start_time')}</Label>
                    <Input type="time" value={newShiftStart} onChange={e => setNewShiftStart(e.target.value)} className="h-11 font-black bg-muted/30 border-none rounded-lg" />
                 </div>
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('end_time')}</Label>
                    <Input type="time" value={newShiftEnd} onChange={e => setNewShiftEnd(e.target.value)} className="h-11 font-black bg-muted/30 border-none rounded-lg" />
                 </div>
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 border-t gap-3 shrink-0">
              <Button variant="ghost" onClick={() => setIsAddOpen(false)} className="font-bold text-xs h-10 px-6">{t('cancel')}</Button>
              <Button className="bg-premium-gradient px-8 font-black border-none shadow-lg shadow-primary/20 h-10 text-xs text-white" onClick={handleAddShift} disabled={!newShiftName}>
                 {t('save')}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog: Assign Staff to Shift */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="max-w-md rounded-xl border-none shadow-2xl p-0 overflow-hidden bg-card">
           <div className="bg-premium-gradient p-6 text-white relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              <DialogHeader className="relative z-10">
                 <DialogTitle className="text-xl font-black">{t('assign_staff_to_shift')}</DialogTitle>
                 <DialogDescription className="text-white/70 font-medium">{isRtl ? 'جدولة الموظف للعمل في وردية محددة' : 'Schedule staff for a specific shift'}</DialogDescription>
              </DialogHeader>
           </div>
           <div className="p-6 space-y-5" dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_staff')}</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="w-full h-11 justify-between font-bold text-xs bg-muted/30 border-primary/5 rounded-lg shadow-sm">
                          {selectedStaff || t('select_staff')}
                          <Search className="w-3.5 h-3.5 opacity-50" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                       {mockStaff.map(s => (
                         <button key={s.name} onClick={() => setSelectedStaff(s.name)} className={cn("w-full text-right px-3 py-2 text-xs font-bold hover:bg-primary/5 rounded-md transition-colors", selectedStaff === s.name && "text-primary bg-primary/5")}>
                            {s.name} <span className="text-[9px] text-muted-foreground opacity-60">({t(s.dept as any)})</span>
                         </button>
                       ))}
                    </PopoverContent>
                 </Popover>
              </div>

              <div className="space-y-2">
                 <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_shift')}</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="outline" className="w-full h-11 justify-between font-bold text-xs bg-muted/30 border-primary/5 rounded-lg shadow-sm">
                          {selectedShiftId ? (t(shifts.find(s => s.id === selectedShiftId)?.nameKey as any) !== shifts.find(s => s.id === selectedShiftId)?.nameKey ? t(shifts.find(s => s.id === selectedShiftId)?.nameKey as any) : shifts.find(s => s.id === selectedShiftId)?.nameKey) : t('select_shift')}
                          <Clock className="w-3.5 h-3.5 opacity-50" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                       {shifts.map(s => (
                         <button key={s.id} onClick={() => setSelectedShiftId(s.id)} className={cn("w-full text-right px-3 py-2 text-xs font-bold hover:bg-primary/5 rounded-md transition-colors", selectedShiftId === s.id && "text-primary bg-primary/5")}>
                            {t(s.nameKey as any) !== s.nameKey ? t(s.nameKey as any) : s.nameKey} <span className="text-[9px] text-muted-foreground opacity-60">({s.start} - {s.end})</span>
                         </button>
                       ))}
                    </PopoverContent>
                 </Popover>
              </div>
           </div>
           <DialogFooter className="p-6 bg-muted/20 border-t gap-3 shrink-0">
              <Button variant="ghost" onClick={() => setIsAssignOpen(false)} className="font-bold text-xs h-10 px-6">{t('cancel')}</Button>
              <Button className="bg-premium-gradient px-8 font-black border-none shadow-lg shadow-primary/20 h-10 text-xs text-white" onClick={handleAssignStaff} disabled={!selectedStaff || !selectedShiftId || isSaving}>
                 {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : t('save_and_complete')}
              </Button>
           </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
