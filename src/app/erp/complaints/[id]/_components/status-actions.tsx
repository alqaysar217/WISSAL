'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  CheckCircle2, 
  ArrowRightLeft, 
  UserPlus, 
  Archive, 
  MoreVertical, 
  Lock, 
  Loader2, 
  ArrowRight,
  Search,
  Check,
  User as UserIcon,
  ShieldCheck,
  XCircle,
  Building2,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs } from 'firebase/firestore';

interface StatusActionsProps {
  complaint: any;
  userProfile: any;
  isOwner: boolean;
  isUnassigned: boolean;
  isSolved: boolean;
  onTakeOwnership: () => Promise<void>;
  onSolve: () => Promise<void>;
  onTransfer: (deptId: string) => Promise<void>;
  onHandover: (staffId: string, staffName: string) => Promise<void>;
  onArchive: () => Promise<void>;
  allDepts: any[];
  firestore: any;
  t: any;
  isRtl: boolean;
}

export function StatusActions({ 
  complaint, userProfile, isOwner, isUnassigned, isSolved, 
  onTakeOwnership, onSolve, onTransfer, onHandover, onArchive,
  allDepts, firestore, t, isRtl 
}: StatusActionsProps) {
  const router = useRouter();
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [isSolveConfirmOpen, setIsSolveConfirmOpen] = useState(false);
  const [isArchiveConfirmOpen, setIsArchiveConfirmOpen] = useState(false);
  const [isReturnConfirmOpen, setIsReturnConfirmOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [selectedDept, setSelectedDept] = useState('');
  const [staffInDept, setStaffInDept] = useState<any[]>([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [staffSearch, setStaffSearch] = useState('');

  const userDept = userProfile?.department || '';
  const isCS = userDept === 'customer_service' || userProfile?.role === 'ADMIN' || !!userProfile?.isDeveloper;
  const isCurrentDeptOwner = complaint?.assignedDepartment === userDept || (isCS && complaint?.assignedDepartment === 'customer_service');

  useEffect(() => {
    if (isHandoverOpen && firestore && userDept) {
      const fetchStaff = async () => {
        const q = query(
          collection(firestore, 'users'), 
          where('department', '==', userDept),
          where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE'])
        );
        const snap = await getDocs(q);
        setStaffInDept(snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(s => s.id !== userProfile.uid));
      };
      fetchStaff();
    }
  }, [isHandoverOpen, firestore, userDept, userProfile?.uid]);

  const handleAction = async (fn: () => Promise<void>) => {
    setIsProcessing(true);
    await fn();
    setIsProcessing(false);
  };

  const handleTransferExec = async () => {
    if (!selectedDept) return;
    await handleAction(() => onTransfer(selectedDept));
    setIsTransferOpen(false);
  };

  const handleReturnToCS = async () => {
    await handleAction(() => onTransfer('customer_service'));
    setIsReturnConfirmOpen(false);
  };

  const handleHandoverExec = async () => {
    const staff = staffInDept.find(s => s.id === selectedStaffId);
    if (!staff) return;
    await handleAction(() => onHandover(staff.id, staff.name));
    setIsHandoverOpen(false);
  };

  return (
    <div className="flex items-center justify-between bg-card p-3 rounded-md border border-border/50 shrink-0 mb-4 shadow-sm">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-md">
          <ArrowRight className={cn("w-5 h-5", !isRtl && "rotate-180")} />
        </Button>
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-primary uppercase">{complaint?.referenceNumber}</span>
            <Badge className={cn("text-[9px] font-black uppercase", isSolved && "bg-green-600 text-white")}>
              {t(`status_${complaint?.status.toLowerCase()}` as any)}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* زر الاستلام يظهر فقط إذا كان البلاغ في عهدة قسم الموظف حالياً وغير مسند لأحد */}
        {isUnassigned && isCurrentDeptOwner && !isSolved && (
          <Button 
            onClick={() => handleAction(onTakeOwnership)} 
            disabled={isProcessing}
            className="h-8 bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] rounded-lg gap-1.5 px-4 shadow-sm active:scale-95 transition-all"
          >
            {isProcessing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
            {isRtl ? 'استلام ملف البلاغ' : 'Take Ownership'}
          </Button>
        )}
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md hover:bg-muted transition-colors">
              <MoreVertical className="w-4 h-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-64 font-bold border-primary/5 shadow-2xl rounded-xl p-1.5 bg-card">
             {(isOwner || userProfile?.isDeveloper) && !isSolved ? (
               <>
                {isCS ? (
                  <>
                    <DropdownMenuItem onClick={() => setIsSolveConfirmOpen(true)} className="gap-2 text-green-600 text-[11px] py-3 rounded-lg hover:bg-green-50 cursor-pointer">
                        <CheckCircle2 className="w-4 h-4" /> {t('status_solved')}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsTransferOpen(true)} className="gap-2 text-[11px] py-3 rounded-lg hover:bg-primary/5 cursor-pointer">
                        <ArrowRightLeft className="w-4 h-4 text-blue-500" /> {isRtl ? 'تحويل للقسم المختص' : 'Transfer to Dept'}
                    </DropdownMenuItem>
                  </>
                ) : (
                  <DropdownMenuItem onClick={() => setIsReturnConfirmOpen(true)} className="gap-2 text-orange-600 text-[11px] py-3 rounded-lg hover:bg-orange-50 cursor-pointer">
                      <RotateCcw className="w-4 h-4" /> {isRtl ? 'إعادة لخدمة العملاء' : 'Return to CS'}
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuItem onClick={() => setIsHandoverOpen(true)} className="gap-2 text-[11px] py-3 rounded-lg hover:bg-primary/5 cursor-pointer">
                    <UserPlus className="w-4 h-4 text-orange-500" /> {isRtl ? 'تسليم وردية (زميل)' : 'Handover Task'}
                </DropdownMenuItem>
               </>
             ) : isSolved ? (
               <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1 flex flex-col items-center gap-2">
                  <Lock className="w-4 h-4 opacity-50" /> {isRtl ? 'تم حل البلاغ وإغلاق الصلاحيات' : 'Solved and locked'}
               </div>
             ) : !isCurrentDeptOwner ? (
               <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1 flex flex-col items-center gap-2">
                  <Lock className="w-4 h-4 opacity-50" /> {isRtl ? 'البلاغ في عهدة قسم آخر' : 'Owned by another dept'}
               </div>
             ) : !isOwner && (
               <div className="p-3 text-[9px] text-muted-foreground text-center italic bg-muted/20 rounded-md mb-1 flex flex-col items-center gap-2">
                  <Lock className="w-4 h-4 opacity-50" /> {isRtl ? 'المهمة في عهدة موظف آخر' : 'Owned by someone else'}
               </div>
             )}
             
             {isCS && (
               <>
                <div className="h-px bg-muted my-1" />
                <DropdownMenuItem onClick={() => setIsArchiveConfirmOpen(true)} className="gap-2 text-primary text-[11px] py-3 rounded-lg hover:bg-primary/5 cursor-pointer">
                    <Archive className="w-4 h-4" /> {isRtl ? 'نقل للأرشيف الإداري' : 'Archive'}
                </DropdownMenuItem>
               </>
             )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Confirmation Dialogs */}
      <AlertDialog open={isSolveConfirmOpen} onOpenChange={setIsSolveConfirmOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-green-600 p-6 text-white flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl"><CheckCircle2 className="w-8 h-8" /></div>
              <h3 className="text-lg font-black">{isRtl ? 'تأكيد الحل النهائي' : 'Confirm Solution'}</h3>
           </div>
           <div className="p-6 space-y-4">
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">
                {isRtl ? 'هل تأكدت من حل المشكلة نهائياً؟ سيتم إخطار العميل رسمياً بالحل وإغلاق الملف.' : 'Are you sure the problem is solved? Customer will be notified and ticket closed.'}
              </p>
              <div className="flex flex-col gap-2">
                 <Button onClick={() => handleAction(onSolve).then(() => setIsSolveConfirmOpen(false))} disabled={isProcessing} className="w-full h-12 rounded-xl font-black text-xs bg-green-600 hover:bg-green-700 border-none shadow-lg text-white">
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'نعم، تم الحل' : 'Yes, Solved')}
                 </Button>
                 <Button variant="ghost" onClick={() => setIsSolveConfirmOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">{t('cancel')}</Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isReturnConfirmOpen} onOpenChange={setIsReturnConfirmOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-2xl border-none shadow-2xl p-0 overflow-hidden bg-card" dir={isRtl ? 'rtl' : 'ltr'}>
           <div className="bg-orange-500 p-6 text-white flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-xl"><RotateCcw className="w-8 h-8" /></div>
              <h3 className="text-lg font-black">{isRtl ? 'إعادة لخدمة العملاء' : 'Return to CS'}</h3>
           </div>
           <div className="p-6 space-y-4">
              <p className="text-xs font-bold text-center text-foreground leading-relaxed">
                {isRtl ? 'هل انتهيت من معالجة البلاغ وتريد إعادته لخدمة العملاء لإخطار العميل بالنتيجة؟' : 'Have you finished processing and want to return this to CS for client update?'}
              </p>
              <div className="flex flex-col gap-2">
                 <Button onClick={handleReturnToCS} disabled={isProcessing} className="w-full h-12 rounded-xl font-black text-xs bg-orange-600 hover:bg-orange-700 border-none shadow-lg text-white">
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'نعم، إعادة الآن' : 'Yes, Return Now')}
                 </Button>
                 <Button variant="ghost" onClick={() => setIsReturnConfirmOpen(false)} className="w-full h-10 text-[11px] font-bold text-muted-foreground">{t('cancel')}</Button>
              </div>
           </div>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white">
            <DialogHeader><DialogTitle className="text-xl font-black">{isRtl ? 'تحويل للقسم المختص' : 'Transfer to Dept'}</DialogTitle></DialogHeader>
          </div>
          <div className="p-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{t('select_dept')}</Label>
                <Select value={selectedDept} onValueChange={setSelectedDept}>
                   <SelectTrigger className="h-12 font-bold bg-muted/20 border-primary/5 rounded-xl">
                      <SelectValue placeholder={t('select_dept')} />
                   </SelectTrigger>
                   <SelectContent className="font-bold">
                      {allDepts.filter(d => d.id !== (complaint.assignedDepartment || userDept)).map(dept => (
                        <SelectItem key={dept.id} value={dept.id}>{isRtl ? dept.nameAr : dept.nameEn}</SelectItem>
                      ))}
                   </SelectContent>
                </Select>
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
             <Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl">{t('cancel')}</Button>
             <Button onClick={handleTransferExec} disabled={isProcessing || !selectedDept} className="bg-premium-gradient px-10 font-black border-none shadow-lg text-white rounded-xl active:scale-95">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : t('confirm_receipt')}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isHandoverOpen} onOpenChange={setIsHandoverOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-premium-gradient p-6 text-white">
            <DialogHeader><DialogTitle className="text-xl font-black">{isRtl ? 'تسليم وردية' : 'Shift Handover'}</DialogTitle></DialogHeader>
            <DialogDescription className="text-white/70 text-[10px] font-bold uppercase">{isRtl ? 'نقل المهمة لزميل في نفس القسم' : 'Transfer to a colleague in same dept'}</DialogDescription>
          </div>
          <div className="p-8 space-y-6">
             <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'اختيار الموظف المستلم' : 'Select Receiving Staff'}</Label>
                <div className="relative mb-2">
                   <Search className="absolute top-1/2 -translate-y-1/2 right-3 w-4 h-4 text-muted-foreground" />
                   <Input value={staffSearch} onChange={e => setStaffSearch(e.target.value)} className="h-11 pr-10 font-bold bg-muted/20 border-primary/5 rounded-xl" placeholder={t('search_placeholder')} />
                </div>
                <div className="max-h-48 overflow-y-auto custom-scrollbar border rounded-xl bg-muted/5">
                   {staffInDept.filter(s => s.name.includes(staffSearch)).map(s => (
                     <button key={s.id} onClick={() => setSelectedStaffId(s.id)} className={cn("w-full text-right p-3 hover:bg-primary/5 border-b last:border-0 flex items-center justify-between transition-colors", selectedStaffId === s.id && "bg-primary/10 text-primary")}>
                        <div className="flex items-center gap-3">
                           <Avatar className="h-8 w-8"><AvatarFallback className="bg-primary/5 text-primary text-[10px] font-black">{s.name.charAt(0)}</AvatarFallback></Avatar>
                           <span className="text-xs font-bold">{s.name}</span>
                        </div>
                        {selectedStaffId === s.id && <Check className="w-4 h-4" />}
                     </button>
                   ))}
                </div>
             </div>
          </div>
          <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
             <Button variant="ghost" onClick={() => setIsHandoverOpen(false)} className="font-bold text-xs h-11 px-6 rounded-xl">{t('cancel')}</Button>
             <Button onClick={handleHandoverExec} disabled={isProcessing || !selectedStaffId} className="bg-premium-gradient px-10 font-black border-none shadow-lg text-white rounded-xl">
                {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : t('save_and_complete')}
             </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
