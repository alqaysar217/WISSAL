'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useUser, useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, orderBy, addDoc, serverTimestamp, updateDoc, arrayUnion, where, getDocs } from 'firebase/firestore';
import { takeOwnershipTransaction, updateStatusTransaction, logAuditAction, moveToTrash } from '@/firebase/non-blocking-updates';
import { 
  ArrowRight, 
  User, 
  MessageSquare, 
  CheckCircle2, 
  Send,
  Paperclip,
  Loader2,
  ImageIcon,
  Lock,
  ArrowRightLeft,
  UserCheck,
  UserPlus,
  Zap,
  PlayCircle,
  X,
  Info,
  MoreVertical,
  Edit3,
  Archive,
  AlertTriangle,
  Check,
  UserCog,
  ChevronDown,
  Search,
  Users,
  XCircle,
  RefreshCcw,
  Building2,
  FileText,
  Trash2,
  FilePlus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Complaint, ComplaintEvent, ComplaintStatus, ComplaintPriority } from '@/lib/types/wissal';
import { format } from 'date-fns';
import { useERP } from '@/context/erp-context';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { compressImage } from '@/lib/image-utils';

export default function ComplaintDetails() {
  const router = useRouter();
  const params = useParams();
  const complaintId = params.id as string;
  const { user } = useUser();
  const firestore = useFirestore();
  const { t, lang, userProfile, normalizeDept, getDeptName, allRealDepts, hasPermission } = useERP();
  const { toast } = useToast();
  const isRtl = lang === 'ar';
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const hasLoggedView = useRef<string | null>(null);

  const [msgInput, setMsgInput] = useState('');
  const [isInternalMode, setIsInternalMode] = useState(true); 
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isHandoverOpen, setIsHandoverOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  
  const [selectedDept, setSelectedDept] = useState('');
  const [transferReason, setTransferReason] = useState('');
  const [selectedStaffToHandover, setSelectedStaffToHandover] = useState<any>(null);
  const [staffSearchTerm, setStaffSearchTerm] = useState('');
  const [deptStaff, setDeptStaff] = useState<any[]>([]);
  const [isFetchingStaff, setIsFetchingStaff] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isHandingOver, setIsHandingOver] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [replyAttachments, setReplyAttachments] = useState<{ id: string, file: File, preview: string, base64: string }[]>([]);

  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState<ComplaintPriority>('MEDIUM');

  const canUpdate = hasPermission('all_complaints', 'u');
  const canDelete = hasPermission('all_complaints', 'd');

  const complaintRef = useMemoFirebase(() => 
    (complaintId && user) ? doc(firestore, 'complaints', complaintId) : null
  , [firestore, complaintId, user]);
  const { data: complaint, isLoading: isCompLoading } = useDoc<Complaint>(complaintRef);

  useEffect(() => {
    if (complaint && user && firestore && userProfile && hasLoggedView.current !== complaintId) {
      hasLoggedView.current = complaintId;
      logAuditAction(
        firestore,
        { uid: user.uid, name: userProfile.name },
        `معاينة تفاصيل البلاغ والبيانات الحساسة للعميل: ${complaint.customerName}`,
        'VIEW_SENSITIVE',
        `Complaint ID: ${complaintId} (Ref: ${complaint.referenceNumber})`,
        'low'
      );
    }
  }, [complaint, user, firestore, userProfile, complaintId]);

  const eventsQuery = useMemoFirebase(() => 
    (complaintId && user) ? query(collection(firestore, 'complaints', complaintId, 'events'), orderBy('createdAt', 'asc')) : null
  , [firestore, complaintId, user]);
  const { data: events } = useCollection<ComplaintEvent>(eventsQuery);

  const isDeleted = complaint?.status === 'DELETED_BY_CUSTOMER';
  const isSolved = complaint?.status === 'SOLVED';
  const isFinalized = complaint && ['SOLVED', 'CLOSED', 'REJECTED', 'CANCELLED', 'DELETED_BY_CUSTOMER'].includes(complaint.status);
  const isStaffOriginated = complaint && complaint.entryChannel && complaint.entryChannel !== 'APP';

  const isCSorCC = useMemo(() => {
    if (!userProfile) return false;
    const dept = normalizeDept(userProfile.department || '');
    return dept === 'customer_service' || dept === 'call_center' || !!userProfile.isDeveloper || userProfile.role === 'ADMIN';
  }, [userProfile, normalizeDept]);

  const canChatWithCustomer = isCSorCC;

  const isHandledByOthers = useMemo(() => {
    if (!complaint || !user) return false;
    return complaint.assignedTo && complaint.assignedTo !== user.uid;
  }, [complaint, user]);

  const isMyTask = useMemo(() => {
    if (!complaint || !user) return false;
    return complaint.assignedTo === user.uid;
  }, [complaint, user]);

  const canPerformActions = useMemo(() => {
    if (!!userProfile?.isDeveloper) return true;
    if (!canUpdate) return false;
    if (!complaint?.assignedTo) return true;
    return isMyTask;
  }, [userProfile, complaint, isMyTask, canUpdate]);

  useEffect(() => {
    if (complaint) {
      setEditDesc(complaint.description || '');
      setEditPriority(complaint.priority || 'MEDIUM');
    }
  }, [complaint]);

  useEffect(() => {
    if (isStaffOriginated) {
      setIsInternalMode(true);
    } else {
      if (canChatWithCustomer) setIsInternalMode(false);
      else setIsInternalMode(true);
    }
  }, [isStaffOriginated, canChatWithCustomer]);

  useEffect(() => {
    if (isHandoverOpen && userProfile?.department && firestore) {
      const fetchStaff = async () => {
        setIsFetchingStaff(true);
        try {
          const q = query(
            collection(firestore, 'users'), 
            where('department', '==', userProfile.department),
            where('role', 'in', ['ADMIN', 'MANAGER', 'EMPLOYEE'])
          );
          const snap = await getDocs(q);
          const results = snap.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter((s: any) => s.id !== user?.uid); 
          setDeptStaff(results);
        } catch (e) {
          console.error(e);
        } finally {
          setIsFetchingStaff(false);
        }
      };
      fetchStaff();
    }
  }, [isHandoverOpen, userProfile?.department, firestore, user?.uid]);

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter(e => {
      if (e.type === 'MESSAGE' && !canChatWithCustomer) return false;
      if (e.type === 'CREATE' && !canChatWithCustomer) return false;
      
      if (isInternalMode) {
        return (e.type === 'INTERNAL_NOTE' || e.type === 'TRANSFER' || e.type === 'STATUS_CHANGE' || e.type === 'CREATE');
      }
      return (e.type === 'MESSAGE' || e.type === 'CREATE' || e.type === 'STATUS_CHANGE');
    });
  }, [events, isInternalMode, canChatWithCustomer]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [filteredEvents]);

  const handleReplyFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (replyAttachments.length + files.length > 6) {
      toast({
        variant: "destructive",
        title: isRtl ? "تجاوز الحد المسموح" : "Limit Exceeded",
        description: isRtl ? "يمكنك إرسال 6 صور كحد أقصى في الرد الواحد." : "Maximum 6 images per reply.",
      });
      return;
    }

    const newAttachments = await Promise.all(files.map(async file => {
      const base64 = await compressImage(file);
      return {
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview: file.type.startsWith('image/') ? base64 : '',
        base64
      };
    }));
    setReplyAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeReplyAttachment = (id: string) => {
    setReplyAttachments(prev => prev.filter(a => a.id !== id));
  };

  const handleSendMessage = async () => {
    if (!canUpdate || isSending) return;
    if ((!msgInput.trim() && replyAttachments.length === 0) || !user || !complaintId || isDeleted || !complaint) return;
    
    setIsSending(true);
    try {
      const base64List = replyAttachments.map(a => a.base64);
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: isInternalMode ? 'INTERNAL_NOTE' : 'MESSAGE',
        actorId: user.uid,
        actorName: userProfile?.name || user.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee'),
        actorType: 'EMPLOYEE',
        descriptionAr: msgInput,
        descriptionEn: msgInput,
        attachments: base64List,
        createdAt: serverTimestamp(),
        metadata: { isInternal: isInternalMode, staffDept: userProfile?.department }
      });

      if (!isInternalMode && isCSorCC) {
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.customerId,
          titleAr: `رد جديد على بلاغك: ${complaint.referenceNumber}`,
          titleEn: `New Reply on Ticket: ${complaint.referenceNumber}`,
          bodyAr: `قام موظف البنك بالرد على بلاغك، يمكنك المراجعة والرد الآن.`,
          bodyEn: `Bank staff has replied to your complaint, please review and reply.`,
          type: 'MESSAGE',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else if (isInternalMode) {
        if (isCSorCC) {
          await addDoc(collection(firestore, 'notifications'), {
            userId: complaint.assignedTo || null,
            targetDepartment: !complaint.assignedTo ? complaint.assignedDepartment : null,
            titleAr: `ملاحظة إدارية جديدة: ${complaint.referenceNumber}`,
            titleEn: `New Administrative Note: ${complaint.referenceNumber}`,
            bodyAr: `قام موظف خدمة العملاء بإضافة ملاحظة جديدة بخصوص هذا البلاغ.`,
            bodyEn: `CS staff added a new internal note for this ticket.`,
            type: 'MESSAGE',
            complaintId: complaintId,
            isRead: false,
            createdAt: serverTimestamp()
          });
        } else {
          ['customer_service', 'call_center'].forEach(async (dept) => {
            await addDoc(collection(firestore, 'notifications'), {
              targetDepartment: dept,
              titleAr: `رد فني داخلي: ${complaint.referenceNumber}`,
              titleEn: `Internal Technical Reply: ${complaint.referenceNumber}`,
              bodyAr: `قام القسم المختص (${getDeptName(userProfile?.department)}) بالرد داخلياً، يرجى مراجعته.`,
              bodyEn: `Technical department (${getDeptName(userProfile?.department)}) has replied internally.`,
              type: 'MESSAGE',
              complaintId: complaintId,
              isRead: false,
              createdAt: serverTimestamp()
            });
          });
        }
      }

      setMsgInput('');
      setReplyAttachments([]);
    } catch (e) {
      toast({ variant: "destructive", title: isRtl ? "فشل الإرسال" : "Send Failed" });
    } finally {
      setIsSending(false);
    }
  };

  const handleTakeOwnership = async () => {
    if (!canUpdate || isUpdating) return;
    if (!firestore || !user || isHandledByOthers || !complaint) return;
    
    setIsUpdating(true);
    const res = await takeOwnershipTransaction(
      firestore, 
      complaintId, 
      user.uid, 
      userProfile?.name || 'Staff', 
      userProfile?.department || ''
    );

    if (res.success) {
      if (!isCSorCC) {
        ['customer_service', 'call_center'].forEach(async (dept) => {
          await addDoc(collection(firestore, 'notifications'), {
            targetDepartment: dept,
            titleAr: `بدء المعالجة الفنية: ${complaint.referenceNumber}`,
            titleEn: `Technical Processing Started: ${complaint.referenceNumber}`,
            bodyAr: `الموظف ${userProfile?.name} من قسم ${getDeptName(userProfile?.department)} استلم البلاغ وبدأ العمل عليه.`,
            bodyEn: `Staff ${userProfile?.name} from ${getDeptName(userProfile?.department)} started working on this.`,
            type: 'STATUS',
            complaintId: complaintId,
            isRead: false,
            createdAt: serverTimestamp()
          });
        });
      }

      await addDoc(collection(firestore, 'notifications'), {
        userId: complaint.customerId,
        titleAr: `بدء معالجة بلاغك: ${complaint.referenceNumber}`,
        titleEn: `Processing Started: ${complaint.referenceNumber}`,
        bodyAr: `الموظف المختص بدأ الآن في معالجة بلاغك.`,
        bodyEn: `Specialized staff has started processing your ticket.`,
        type: 'STATUS',
        complaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp()
      });

      toast({ title: isRtl ? "تم الاستلام بنجاح" : "Task Taken Successfully" });
    } else {
      toast({ variant: "destructive", title: isRtl ? "فشل الاستلام" : "Take Failed", description: String(res.error) });
    }
    setIsUpdating(false);
  };

  const handleStatusChange = async (newStatus: ComplaintStatus, label: string) => {
    if (!canUpdate || isUpdating) return;
    if (!firestore || !user || isDeleted || !complaint || !canPerformActions) return;
    if (complaint.status === newStatus) return;

    if (newStatus === 'SOLVED' && !['IN_PROGRESS', 'IN_REVIEW', 'ASSIGNED'].includes(complaint.status)) {
       toast({ variant: "warning", title: isRtl ? "خطأ إجرائي" : "Procedural Error", description: isRtl ? "يجب بدء العمل على البلاغ أولاً قبل تحديد أنه تم الحل." : "Must start working on ticket before marking as solved." });
       return;
    }

    setIsUpdating(true);
    let statusToUpdate = newStatus;
    let actualLabelAr = label;
    let actualLabelEn = label;

    if (newStatus === 'SOLVED' && !isCSorCC) {
      statusToUpdate = 'IN_REVIEW' as any;
      actualLabelAr = 'تم إكمال العمل الفني (بانتظار مراجعة خدمة العملاء)';
      actualLabelEn = 'Technical work completed (Pending CS Review)';
    }

    const res = await updateStatusTransaction(
      firestore,
      complaintId,
      user.uid,
      userProfile?.name || 'Staff',
      statusToUpdate,
      actualLabelAr,
      actualLabelEn
    );

    if (res.success) {
      if (isCSorCC) {
        await addDoc(collection(firestore, 'notifications'), {
          userId: complaint.customerId,
          titleAr: `تحديث حالة بلاغك: ${actualLabelAr}`,
          titleEn: `Ticket Status Updated: ${actualLabelEn}`,
          bodyAr: `تم تحديث حالة بلاغك رقم ${complaint.referenceNumber} إلى ${actualLabelAr}.`,
          bodyEn: `Your ticket ${complaint.referenceNumber} status has changed to ${actualLabelEn}.`,
          type: 'STATUS',
          complaintId: complaintId,
          isRead: false,
          createdAt: serverTimestamp()
        });
      } else {
        ['customer_service', 'call_center'].forEach(async (dept) => {
          await addDoc(collection(firestore, 'notifications'), {
            targetDepartment: dept,
            titleAr: `تحديث فني: ${complaint.referenceNumber}`,
            titleEn: `Technical Update: ${complaint.referenceNumber}`,
            bodyAr: `قام القسم المختص بتغيير حالة البلاغ داخلياً إلى: ${actualLabelAr}.`,
            bodyEn: `Technical dept changed status to: ${actualLabelEn}.`,
            type: 'STATUS',
            complaintId: complaintId,
            isRead: false,
            createdAt: serverTimestamp()
          });
        });
      }
      toast({ title: isRtl ? "تم تحديث الحالة" : "Status Updated" });
    } else {
      toast({ variant: "destructive", title: "Update Failed" });
    }
    setIsUpdating(false);
  };

  const handleHandover = async () => {
    if (!canUpdate || isHandingOver) return;
    if (!complaintRef || !selectedStaffToHandover || !user || isFinalized || !complaint || !canPerformActions) return;
    
    setIsHandingOver(true);
    try {
      await updateDoc(complaintRef, {
        assignedTo: selectedStaffToHandover.id,
        involvedStaff: arrayUnion(selectedStaffToHandover.id),
        updatedAt: serverTimestamp()
      });

      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'TRANSFER',
        actorId: user.uid,
        actorName: userProfile?.name || 'Staff',
        actorType: 'EMPLOYEE',
        descriptionAr: `تم تسليم الوردية للموظف: ${selectedStaffToHandover.name}`,
        descriptionEn: `Shift handed over to: ${selectedStaffToHandover.name}`,
        createdAt: serverTimestamp(),
        metadata: { from: user.uid, to: selectedStaffToHandover.id }
      });

      await addDoc(collection(firestore, 'notifications'), {
        userId: selectedStaffToHandover.id,
        titleAr: `بلاغ مسند لك (تسليم وردية): ${complaint.referenceNumber}`,
        titleEn: `Handover Received: ${complaint.referenceNumber}`,
        bodyAr: `قام الزميل ${userProfile?.name} بتسليم البلاغ لك لمتابعته شخصياً.`,
        bodyEn: `Colleague ${userProfile?.name} has handed over this ticket to you.`,
        type: 'TRANSFER',
        complaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp()
      });

      setIsHandoverOpen(false);
      toast({ title: isRtl ? "تم التسليم بنجاح" : "Handover Successful" });
    } catch (e) {
      toast({ variant: "destructive", title: "Handover Error" });
    } finally {
      setIsHandingOver(false);
    }
  };

  const handleTransfer = async () => {
    if (!canUpdate || isUpdating) return;
    if (!complaintRef || !selectedDept || isFinalized || !complaint || !canPerformActions) return;
    
    setIsUpdating(true);
    try {
      const targetDeptObj = allRealDepts?.find(d => d.id === selectedDept);
      
      await updateDoc(complaintRef, { 
        assignedDepartment: selectedDept, 
        status: 'TRANSFERRED', 
        assignedTo: null,
        updatedAt: serverTimestamp() 
      });
      
      await addDoc(collection(firestore, 'complaints', complaintId, 'events'), {
        type: 'TRANSFER', 
        actorId: user?.uid || '', 
        actorName: userProfile?.name || 'Staff', 
        actorType: 'EMPLOYEE', 
        descriptionAr: `تم توجيه البلاغ إلى قسم: ${isRtl ? targetDeptObj?.nameAr : targetDeptObj?.nameEn}`, 
        descriptionEn: `Routed to: ${targetDeptObj?.nameEn}`, 
        createdAt: serverTimestamp(), 
        metadata: { targetDept: selectedDept, reason: transferReason }
      });

      await addDoc(collection(firestore, 'notifications'), {
        targetDepartment: selectedDept,
        titleAr: `بلاغ فني جديد محول لقسمكم: ${complaint.referenceNumber}`,
        titleEn: `New Complaint Routed: ${complaint.referenceNumber}`,
        bodyAr: `تم تحويل بلاغ لقسمكم للمراجعة الفنية واستلامه من قبل الموظف المتاح.`,
        bodyEn: `Complaint routed to your department for technical review.`,
        type: 'TRANSFER',
        complaintId: complaintId,
        isRead: false,
        createdAt: serverTimestamp()
      });

      setIsTransferOpen(false);
      setTransferReason('');
      toast({ title: isRtl ? "تم التحويل للقسم" : "Transferred to Dept" });
    } catch (e) {
      toast({ variant: "destructive", title: "Transfer Error" });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleArchive = async () => {
    if (!canUpdate || isUpdating) return;
    if (!complaintRef || !canPerformActions) return;
    setIsUpdating(true);
    try {
      await updateDoc(complaintRef, { status: 'CLOSED', updatedAt: serverTimestamp() });
      toast({ title: isRtl ? "تمت الأرشفة" : "Archived" });
      router.push('/erp/complaints');
    } catch (e) {
      toast({ variant: "destructive", title: "Archive Error" });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!complaintRef || !firestore || !userProfile || !canDelete || isDeleting) return;
    setIsDeleting(true);
    try {
      await moveToTrash(
        firestore, 
        complaintRef, 
        'COMPLAINT', 
        { uid: userProfile.uid, name: userProfile.name }, 
        `حذف بلاغ مصرفي: ${complaint?.referenceNumber}`
      );
      toast({ variant: "success", title: isRtl ? "تم النقل للسلة" : "Moved to Trash" });
      router.push('/erp/complaints');
    } catch (e) {
      toast({ variant: "destructive", title: "Error deleting complaint" });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const proceduralSteps = useMemo(() => {
    if (!events) return [];
    return events.filter(e => 
      e.type === 'CREATE' || 
      e.type === 'TRANSFER' || 
      (e.type === 'STATUS_CHANGE' && (e.metadata?.status === 'SOLVED' || e.metadata?.status === 'IN_PROGRESS' || e.metadata?.status === 'IN_REVIEW'))
    ).map(e => ({
      id: e.id,
      icon: e.type === 'CREATE' ? FilePlus : 
            e.type === 'TRANSFER' ? ArrowRightLeft : 
            (e.metadata?.status === 'IN_PROGRESS' || e.metadata?.status === 'IN_REVIEW') ? PlayCircle : 
            CheckCircle2,
      title: e.type === 'CREATE' ? (isRtl ? 'تم تأسيس البلاغ بواسطة' : 'Raised by') :
             e.type === 'TRANSFER' ? (isRtl ? 'تم تحويل البلاغ بواسطة' : 'Routed by') : 
             (e.metadata?.status === 'IN_PROGRESS' || e.metadata?.status === 'IN_REVIEW') ? (isRtl ? 'قيد العمل / المراجعة' : 'Working / Reviewing') : 
             (isRtl ? 'تم الحل النهائي' : 'Solved by'),
      actor: e.actorName,
      time: e.createdAt,
      desc: isRtl ? e.descriptionAr : e.descriptionEn,
      active: true
    }));
  }, [events, isRtl]);

  const filteredDeptStaff = useMemo(() => {
    return deptStaff.filter(s => s.name?.toLowerCase().includes(staffSearchTerm.toLowerCase()));
  }, [deptStaff, staffSearchTerm]);

  if (isCompLoading) return <div className="flex items-center justify-center h-screen bg-background"><Loader2 className="animate-spin text-primary w-8 h-8" /></div>;
  if (!complaint) return <div className="p-8 text-center bg-background min-h-screen font-bold">{t('not_found' as any)}</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in duration-500 max-w-[1600px] mx-auto overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-card p-3 rounded-md shadow-sm border border-border/50 shrink-0 mb-3 z-40 sticky top-0 transition-all">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8 rounded-md hover:bg-primary/5">
            {isRtl ? <ArrowRight className="w-4 w-4" /> : <ArrowRight className="w-4 w-4 rotate-180" />}
          </Button>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-black text-primary uppercase tracking-tighter">{complaint.referenceNumber}</h1>
            <Badge className={cn("text-[9px] font-black uppercase border-none rounded-md px-2 py-0.5", isDeleted ? "bg-red-500/10 text-red-600" : isSolved ? "bg-green-500 text-white" : "bg-primary/10 text-primary")}>
              {t(('status_' + complaint.status.toLowerCase()) as any)}
            </Badge>
            <Badge variant="outline" className="text-[9px] font-black uppercase border-border bg-muted/30">
               {getDeptName(complaint.assignedDepartment || complaint.categoryId)}
            </Badge>
          </div>
        </div>

        {!isDeleted && (
          <div className="flex items-center gap-1.5 animate-in fade-in duration-300">
            {!complaint.assignedTo && !isFinalized && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleTakeOwnership} 
                disabled={isUpdating || !canUpdate}
                className="h-8 text-[10px] font-black rounded-lg gap-1.5 px-3 shadow-sm border-blue-500/20 text-blue-600 hover:bg-blue-50"
              >
                {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : !canUpdate ? <><Lock className="w-3 h-3" /> {isRtl ? 'محمي' : 'Locked'}</> : <><PlayCircle className="w-3.5 h-3.5" /> {isRtl ? 'استلام وبدء العمل' : 'Take & Start'}</>}
              </Button>
            )}

            {isHandledByOthers && (
              <Badge className="h-8 bg-muted text-muted-foreground font-black text-[9px] px-3 border-none flex items-center gap-1.5 rounded-lg shadow-sm">
                <UserCog className="w-3.5 h-3.5" /> {isRtl ? `بعهدة: ${events?.findLast(e => e.metadata?.assignedTo)?.actorName || 'زميل'}` : 'Handled by others'}
              </Badge>
            )}

            {isMyTask && !isFinalized && (
              <div className="flex items-center gap-1.5">
                <Badge className="h-8 bg-green-500 text-white font-black text-[9px] px-3 border-none flex items-center gap-1.5 rounded-lg shadow-sm">
                   <UserCheck className="w-3.5 h-3.5" /> {isRtl ? 'أنت تعمل عليها' : 'My Task'}
                </Badge>
                
                <Dialog open={isHandoverOpen} onOpenChange={setIsHandoverOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      disabled={!canUpdate || isHandingOver}
                      className="h-8 text-[10px] font-black border-primary/20 text-primary hover:bg-primary/5 rounded-lg gap-1.5 px-3 shadow-sm"
                    >
                        {!canUpdate ? <Lock className="w-3 h-3" /> : <ArrowRightLeft className="w-3.5 h-3.5" />} {isRtl ? 'تسليم الوردية' : 'Shift Handover'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden">
                    <div className="bg-premium-gradient p-6 text-white shrink-0">
                      <DialogHeader><DialogTitle className="text-xl font-black">{isRtl ? 'تسليم الوردية للزملاء' : 'Shift Handover'}</DialogTitle></DialogHeader>
                      <DialogDescription className="text-white/70 text-xs">{isRtl ? 'حول العمل لزميل مناوب في الفترة التالية من نفس القسم.' : 'Transfer task to a colleague.'}</DialogDescription>
                    </div>
                    <div className="p-6 space-y-4" dir={isRtl ? 'rtl' : 'ltr'}>
                        <div className="space-y-2">
                          <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">{isRtl ? 'اختيار الزميل المُستلم' : 'Select Colleague'}</Label>
                          <Popover>
                              <PopoverTrigger asChild>
                                <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs bg-muted/20 border-primary/5 rounded-xl">
                                    {selectedStaffToHandover ? selectedStaffToHandover.name : (isRtl ? 'ابحث عن موظف...' : 'Search staff...')}
                                    <Search className="w-4 h-4 opacity-40" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[340px] p-1 shadow-2xl rounded-xl border-border bg-card" align="start">
                                <div className="p-2 border-b bg-muted/10 mb-1">
                                    <div className="relative">
                                      <Search className={cn("absolute top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground", isRtl ? "right-2" : "left-2")} />
                                      <Input className={cn("h-8 text-[11px] font-bold border-none bg-muted/20", isRtl ? "pr-7" : "pl-7")} placeholder={t('search_placeholder')} value={staffSearchTerm} onChange={e => setStaffSearchTerm(e.target.value)} />
                                    </div>
                                </div>
                                <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                    {isFetchingStaff ? (
                                      <div className="p-4 text-center"><Loader2 className="w-4 h-4 animate-spin mx-auto text-primary" /></div>
                                    ) : filteredDeptStaff.length > 0 ? filteredDeptStaff.map(s => (
                                      <button key={s.id} onClick={() => setSelectedStaffToHandover(s)} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-xs font-bold hover:bg-primary/5 rounded-lg transition-colors flex items-center justify-between", selectedStaffToHandover?.id === s.id && "bg-primary/5 text-primary")}>
                                        <span>{s.name}</span>
                                        <Badge variant="outline" className="text-[8px] font-bold uppercase opacity-60">{t(s.role?.toLowerCase() as any)}</Badge>
                                      </button>
                                    )) : <p className="p-4 text-center text-[10px] text-muted-foreground">{isRtl ? 'لا يوجد زملاء متاحين حالياً في قسمك' : 'No colleagues available'}</p>}
                                </div>
                              </PopoverContent>
                          </Popover>
                        </div>
                    </div>
                    <DialogFooter className="p-6 bg-muted/20 border-t gap-3 shrink-0 flex flex-row justify-end">
                        <Button variant="ghost" onClick={() => setIsHandoverOpen(false)} className="font-bold text-xs">{t('cancel')}</Button>
                        <Button onClick={handleHandover} disabled={isHandingOver || !selectedStaffToHandover} className="bg-premium-gradient border-none font-black px-10 h-11 shadow-lg text-white">
                          {isHandingOver ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ArrowRightLeft className="w-4 h-4" /> {isRtl ? 'تأكيد التسليم' : 'Confirm Handover'}</>}
                        </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            )}

            {canPerformActions && !isFinalized && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={isUpdating || !canUpdate}
                    className="h-8 text-[10px] font-black border-primary/20 text-primary hover:bg-primary/5 rounded-lg gap-1.5 px-3 shadow-sm transition-all"
                  >
                    {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : !canUpdate ? <><Lock className="w-3 h-3" /> {isRtl ? 'محمي' : 'Locked'}</> : <><RefreshCcw className="w-3.5 h-3.5" /> {isRtl ? 'تغيير الحالة' : 'Change Status'}</>}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold rounded-xl shadow-2xl p-1.5 bg-card">
                  {isCSorCC ? (
                    <>
                      <DropdownMenuItem onClick={() => handleStatusChange('IN_PROGRESS', t('status_in_progress'))} className="gap-2 py-3 cursor-pointer rounded-lg hover:bg-blue-50 text-blue-600">
                          <PlayCircle className="w-4 h-4" /> {t('status_in_progress')}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange('SOLVED', t('status_solved'))} className="gap-2 py-3 cursor-pointer rounded-lg hover:bg-green-50 text-green-600">
                          <CheckCircle2 className="w-4 h-4" /> {t('status_solved')}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange('REJECTED', t('status_rejected'))} className="gap-2 py-3 cursor-pointer rounded-lg hover:bg-red-50 text-red-600">
                          <XCircle className="w-4 h-4" /> {t('status_rejected')}
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={() => handleStatusChange('IN_PROGRESS', t('status_in_progress'))} className="gap-2 py-3 cursor-pointer rounded-lg hover:bg-blue-50 text-blue-600">
                          <PlayCircle className="w-4 h-4" /> {t('status_in_progress')}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange('SOLVED', isRtl ? 'منتهية فنيًا' : 'Completed')} className="gap-2 py-3 cursor-pointer rounded-lg hover:bg-green-50 text-green-600">
                          <CheckCircle2 className="w-4 h-4" /> {isRtl ? 'منتهية (إكمال العمل)' : 'Mark as Finished'}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            {canPerformActions && isCSorCC && !isFinalized && (
              <Dialog open={isTransferOpen} onOpenChange={setIsTransferOpen}>
                <DialogTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    disabled={!canUpdate || isUpdating}
                    className="h-8 text-[10px] font-black border-orange-500/20 text-orange-600 hover:bg-orange-50 rounded-lg gap-1.5 px-3 shadow-sm"
                  >
                    {!canUpdate ? <Lock className="w-3 h-3" /> : <ArrowRightLeft className="w-3.5 h-3.5" />} {isRtl ? 'تحويل القسم' : 'Transfer'}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md rounded-2xl bg-card border-none shadow-2xl p-0 overflow-hidden">
                  <div className="bg-premium-gradient p-6 text-white relative shrink-0">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                    <DialogHeader className="relative z-10">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 shadow-xl">
                          <ArrowRightLeft className="w-6 h-6 text-white" />
                        </div>
                        <div className={cn(isRtl ? "text-right" : "text-left")}>
                           <DialogTitle className="text-xl font-black">{isRtl ? 'توجيه البلاغ لقسم متخصص' : 'Route Ticket to Dept'}</DialogTitle>
                           <DialogDescription className="text-white/70 text-xs font-medium">{isRtl ? 'حول البلاغ للقسم الفني المختص لمعالجة المشكلة' : 'Route ticket to technical dept'}</DialogDescription>
                        </div>
                      </div>
                    </DialogHeader>
                  </div>
                  
                  <div className="p-8 space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-1">
                          <Building2 className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'القسم الفني المستهدف' : 'Target Technical Dept'}
                        </Label>
                        <select className="w-full h-12 bg-muted/30 border-primary/5 rounded-xl px-4 font-bold text-xs outline-none appearance-none" value={selectedDept} onChange={e => setSelectedDept(e.target.value)} disabled={isUpdating}>
                            <option value="">{isRtl ? '-- اختر القسم المصرفي --' : '-- Select Banking Dept --'}</option>
                            {allRealDepts?.filter(d => d.id !== userProfile?.department).map(d => (
                              <option key={d.id} value={d.id}>{isRtl ? d.nameAr : d.nameEn}</option>
                            ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2 mb-1">
                           <FileText className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'ملاحظة التحويل (السبب)' : 'Transfer Reason'}
                        </Label>
                        <Textarea className="w-full min-h-[120px] bg-muted/30 border-primary/5 rounded-xl p-4 font-medium text-xs resize-none outline-none shadow-inner" placeholder={isRtl ? 'وضح هنا سبب تحويل البلاغ...' : 'Explain why...'} value={transferReason} onChange={e => setTransferReason(e.target.value)} disabled={isUpdating} />
                      </div>
                  </div>
                  <DialogFooter className="p-6 bg-muted/20 border-t gap-3 flex flex-row justify-end">
                      <Button variant="ghost" onClick={() => setIsTransferOpen(false)} className="font-bold text-xs h-11 px-8 rounded-xl">{t('cancel')}</Button>
                      <Button onClick={handleTransfer} disabled={!selectedDept || !transferReason.trim() || isUpdating} className="bg-premium-gradient border-none font-black px-12 h-11 text-xs text-white rounded-xl shadow-lg active:scale-95 transition-all">
                        {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'تأكيد وتحويل الآن' : 'Confirm & Route')}
                      </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-md text-muted-foreground hover:bg-muted">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isRtl ? "start" : "end"} className="w-48 font-bold rounded-xl shadow-2xl p-1.5 bg-card">
                {isStaffOriginated && canPerformActions && (
                  <DropdownMenuItem onClick={() => setIsEditOpen(true)} className="gap-2 py-3 cursor-pointer rounded-lg hover:bg-primary/5">
                    <Edit3 className="w-4 h-4 text-blue-500" /> {t('edit')}
                  </DropdownMenuItem>
                )}
                {canPerformActions && (
                  <DropdownMenuItem onClick={handleArchive} className="gap-2 py-3 cursor-pointer rounded-lg hover:bg-primary/5">
                    <Archive className="w-4 h-4 text-orange-500" /> {isRtl ? 'أرشفة البلاغ' : 'Archive'}
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <>
                    <div className="h-px bg-muted my-1" />
                    <DropdownMenuItem 
                      onClick={() => setIsDeleteDialogOpen(true)} 
                      className="gap-2 py-3 cursor-pointer rounded-lg text-destructive hover:bg-destructive/5 font-bold"
                    >
                      <Trash2 className="w-4 h-4" /> {t('delete')}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-0">
        <div className="lg:col-span-3 flex flex-col gap-4 overflow-y-auto custom-scrollbar pr-1 pb-4">
           <Card className="border-none shadow-sm bg-card rounded-md border border-border/50 shrink-0 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><User className="w-3.5 h-3.5 text-primary" /> {t('customer')}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-4">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-premium-gradient flex items-center justify-center text-white font-black text-lg shadow-md">{complaint.customerName.charAt(0)}</div>
                    <div className="flex flex-col min-w-0">
                       <span className="text-xs font-black text-foreground truncate">{complaint.customerName}</span>
                       <span className="text-[10px] text-muted-foreground font-bold ltr text-left tracking-tight">{complaint.customerPhone}</span>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <span className="text-[9px] font-black text-primary uppercase tracking-widest flex items-center gap-2"><ImageIcon className="w-3.5 h-3.5" /> {t('attachments')}</span>
                    {(complaint as any).attachments && (complaint as any).attachments.length > 0 ? (
                       <div className="grid grid-cols-2 gap-2">
                          {(complaint as any).attachments.map((base64: string, i: number) => (
                            <img key={i} src={base64} alt="att" className="rounded-md border border-border/50 bg-muted aspect-square object-cover hover:scale-105 transition-transform cursor-pointer shadow-sm" />
                          ))}
                       </div>
                    ) : <p className="text-[9px] text-muted-foreground italic text-center py-4 bg-muted/10 rounded-md border border-dashed border-border/40 opacity-50">{isRtl ? 'لا توجد مرفقات' : 'No attachments'}</p>}
                 </div>
              </CardContent>
           </Card>

           <Card className="border-none shadow-sm bg-card rounded-md border border-border/50 shrink-0 overflow-hidden">
              <CardHeader className="bg-muted/10 p-3 border-b">
                 <CardTitle className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2"><UserCheck className="w-3.5 h-3.5 text-orange-500" /> {isRtl ? 'المسار الإجرائي' : 'Procedural Path'}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3">
                 <div className="flex flex-col gap-4 relative">
                    <div className={cn("absolute top-1 w-0.5 h-[calc(100%-10px)] bg-border/50", isRtl ? "right-3" : "left-3")} />
                    {proceduralSteps.map((step) => (
                      <div key={step.id} className="flex items-start gap-3 relative z-10">
                        <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 border border-background shadow-sm">
                          <step.icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                          <span className="text-[8px] font-black uppercase truncate text-primary">{step.title}</span>
                          <span className="text-[11px] font-bold leading-none truncate block text-foreground/80">{step.actor}</span>
                          <span className="text-[8px] text-muted-foreground font-mono mt-0.5 opacity-60">
                            {step.time ? format(step.time.toDate(), 'MM/dd HH:mm') : '...'}
                          </span>
                        </div>
                      </div>
                    ))}
                 </div>
              </CardContent>
           </Card>
        </div>

        <div className="lg:col-span-9 flex flex-col bg-card rounded-md shadow-sm border border-border/50 overflow-hidden h-full">
           <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-muted/5 custom-scrollbar flex flex-col">
              <div className={cn("flex flex-col gap-1.5 max-w-[95%] animate-in fade-in duration-700 mb-4", isRtl ? "mr-auto items-end" : "ml-auto items-start")}>
                <div className="p-4 rounded-xl text-[13px] leading-relaxed shadow-lg border bg-primary text-white border-primary relative overflow-hidden group w-full">
                    <div className="absolute top-0 right-0 p-1 opacity-5"><Zap className="w-16 h-16" /></div>
                    <div className="flex items-center justify-between mb-3 border-b border-white/20 pb-2">
                      <div className="flex items-center gap-2">
                          <Badge className="bg-white/20 text-white border-none text-[8px] font-black uppercase px-2 py-0.5">{isRtl ? 'البلاغ الأصلي' : 'Original'}</Badge>
                          <span className="text-[10px] font-black opacity-60 tracking-wider">#{complaint.referenceNumber}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-white/10 p-3 rounded-lg border border-white/5 space-y-2">
                          <p className="font-bold text-xs flex items-center gap-2"><User className="w-3.5 h-3.5" /> {isRtl ? 'بيانات العميل:' : 'Customer Details:'}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-center gap-2 bg-black/10 p-2 rounded"><span className="text-[9px] font-black opacity-60 uppercase">{isRtl ? 'الاسم:' : 'Name:'}</span><span className="text-[11px] font-black">{complaint.customerName}</span></div>
                            <div className="flex items-center gap-2 bg-black/10 p-2 rounded"><span className="text-[9px] font-black opacity-60 uppercase">{isRtl ? 'الهاتف:' : 'Phone:'}</span><span className="text-[11px] font-black ltr">{complaint.customerPhone}</span></div>
                          </div>
                      </div>
                      <div className="space-y-1"><span className="text-[10px] font-black opacity-60 uppercase">{isRtl ? 'وصف المشكلة:' : 'Description:'}</span><p className="font-medium whitespace-pre-wrap leading-snug text-xs">{complaint.description}</p></div>
                    </div>
                </div>
              </div>

              {filteredEvents.map((event) => {
                const isSystem = event.type === 'STATUS_CHANGE' || event.type === 'TRANSFER' || event.type === 'CREATE';
                const isInternal = event.type === 'INTERNAL_NOTE';
                const isCustomer = event.actorType === 'CUSTOMER';
                const isMe = event.actorId === user?.uid;

                if (isSystem) return <div key={event.id} className="flex justify-center items-center py-1"><div className="bg-muted/40 border border-border/50 px-4 py-1.5 rounded-full flex items-center gap-3"><div className={cn("w-1.5 h-1.5 rounded-full", event.type === 'TRANSFER' ? "bg-orange-500" : "bg-green-500")} /><span className="text-[9px] font-black text-muted-foreground uppercase opacity-80">{isRtl ? (event.descriptionAr || event.descriptionEn) : (event.descriptionEn || event.descriptionAr) } • {event.createdAt ? format(event.createdAt.toDate(), 'HH:mm') : '...'}</span></div></div>;

                return (
                  <div key={event.id} className={cn("flex flex-col gap-1.5 max-w-[85%]", isCustomer ? (isRtl ? "mr-auto items-end" : "ml-auto items-start") : isMe ? (isRtl ? "ml-auto items-start" : "mr-auto items-end") : (isRtl ? "mr-auto items-end" : "ml-auto items-start"))}>
                     <div className={cn("p-3.5 rounded-2xl text-[12px] leading-relaxed shadow-sm border transition-all relative overflow-hidden", isMe ? "bg-primary text-white border-primary" : isInternal ? "bg-orange-50 dark:bg-orange-950/20 border-orange-200 text-orange-900 dark:text-orange-400" : isCustomer ? "bg-primary/5 border-primary/20 text-foreground" : "bg-card border-border/50 text-foreground")}>
                        <div className="flex items-center justify-between gap-4 mb-2 pb-1.5 border-b border-current/10"><span className="text-[10px] font-black uppercase tracking-tight">{isMe ? (isRtl ? 'أنت' : 'You') : event.actorName}</span>{isInternal && <Lock className="w-3 h-3 opacity-60" />}</div>
                        <div className="markdown-body text-xs font-medium"><ReactMarkdown remarkPlugins={[remarkGfm]}>{isRtl ? (event.descriptionAr || event.descriptionEn) : (event.descriptionEn || event.descriptionAr)}</ReactMarkdown></div>
                        {(event as any).attachments?.map((b64: string, idx: number) => <img key={idx} src={b64} alt="att" className="rounded-lg w-full mt-2 aspect-video object-cover bg-black/10" />)}
                     </div>
                     <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter opacity-60 px-1">{event.createdAt ? format(event.createdAt.toDate(), 'hh:mm a') : '...'}</span>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
           </div>

           <div className="p-2 border-t bg-card shrink-0 shadow-xl z-20 sticky bottom-0">
              <div className="max-w-6xl mx-auto space-y-2">
                 {replyAttachments.length > 0 && (
                   <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide animate-in slide-in-from-bottom-2">
                     {replyAttachments.map(a => (
                       <div key={a.id} className="relative shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 border-primary/20 shadow-md bg-muted">
                         <img src={a.preview} className="w-full h-full object-cover" />
                         <button onClick={() => removeReplyAttachment(a.id)} disabled={isSending} className="absolute top-1 right-1 p-1 bg-destructive text-white rounded-full shadow-lg hover:scale-110 transition-transform disabled:opacity-50"><X className="w-3.5 h-3.5" /></button>
                       </div>
                     ))}
                   </div>
                 )}

                 <div className="flex items-center gap-2">
                    {!isStaffOriginated && (
                      <div className="flex bg-muted/60 p-1 rounded-lg border border-border/50 shrink-0">
                          <button onClick={() => canChatWithCustomer && setIsInternalMode(false)} className={cn("p-2 rounded-md transition-all", !isInternalMode ? "bg-primary text-white shadow-md" : "text-muted-foreground hover:bg-muted", (!canChatWithCustomer || isFinalized || isSending) && "opacity-30 cursor-not-allowed")} disabled={!canChatWithCustomer || isFinalized || isSending}><MessageSquare className="w-4 h-4" /></button>
                          <button onClick={() => setIsInternalMode(true)} className={cn("p-2 rounded-md transition-all", isInternalMode ? "bg-orange-600 text-white shadow-md" : "text-muted-foreground hover:bg-muted", isSending && "opacity-30")} disabled={isSending}><Lock className="w-4 h-4" /></button>
                      </div>
                    )}
                    <div className={cn("flex-1 flex gap-2 p-1 border rounded-xl transition-all items-center shadow-inner h-10", isInternalMode ? "bg-orange-500/5 border-orange-500/20" : "bg-muted/10 border-border focus-within:border-primary/40", ((isFinalized && !isInternalMode) || isSending) && "opacity-50 pointer-events-none")}>
                        <Input className="border-none shadow-none focus-visible:ring-0 text-xs font-bold bg-transparent h-8" placeholder={isInternalMode ? (isRtl ? "اكتب ملاحظة داخلية..." : "Internal note...") : (isRtl ? "رد مباشر للعميل..." : "Customer Reply...")} value={msgInput} onChange={e => setMsgInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSendMessage()} disabled={(isFinalized && !isInternalMode) || isSending || !canUpdate} />
                        <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg text-muted-foreground hover:text-primary" onClick={() => fileInputRef.current?.click()} disabled={isSending || !canUpdate}><Paperclip className="w-4 h-4" /></Button>
                        <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*,application/pdf" onChange={handleReplyFileChange} />
                    </div>
                    <Button size="icon" className={cn("w-10 h-10 rounded-xl shadow-lg active:scale-90 shrink-0 border-none", isInternalMode ? "bg-orange-600" : "bg-premium-gradient")} onClick={handleSendMessage} disabled={(!msgInput.trim() && replyAttachments.length === 0) || (isFinalized && !isInternalMode) || isSending || !canUpdate}>
                      {isSending ? <Loader2 className="w-4.5 h-4.5 animate-spin text-white" /> : <Send className={cn("w-4.5 h-4.5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                    </Button>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="max-w-[340px] rounded-xl border-none border-t-4 border-red-600 shadow-2xl p-6 flex flex-col items-center text-center bg-card animate-in fade-in zoom-in-95 duration-300" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-600 to-red-950 flex items-center justify-center shadow-xl shadow-red-900/10 mb-4 animate-in zoom-in duration-500"><Trash2 className="w-6 h-6 text-white" /></div>
          <AlertDialogHeader className="space-y-1.5 mb-6 flex flex-col items-center">
            <AlertDialogTitle className="text-base font-black leading-tight text-foreground text-center">{t('delete_confirm_title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-[11px] font-bold leading-relaxed text-muted-foreground/70 px-1 text-center">
              {isRtl ? 'سيتم نقل هذا البلاغ لسلة المحذوفات. يمكنك استعادته خلال 30 يوماً من إعدادات النظام.' : 'This complaint will be moved to the recycle bin. You can restore it within 30 days.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="w-full flex flex-col gap-2 mt-2">
            <Button onClick={handleDelete} disabled={isDeleting} className="h-11 bg-gradient-to-br from-red-600 to-red-950 text-white hover:opacity-90 rounded-xl font-black text-xs shadow-lg border-none active:scale-95">{isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : (isRtl ? 'حذف (نقل للسلة)' : 'Delete (Move to Trash)')}</Button>
            <Button variant="ghost" onClick={() => setIsDeleteDialogOpen(false)} disabled={isDeleting} className="h-10 rounded-xl font-bold text-xs hover:bg-muted text-muted-foreground">{t('cancel')}</Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
