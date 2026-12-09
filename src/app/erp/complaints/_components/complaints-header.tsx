'use client';

import { useState, useRef, useMemo } from 'react';
import { 
  Plus, 
  FileText, 
  Check, 
  Loader2, 
  User, 
  Phone, 
  LayoutGrid, 
  MessageCircle, 
  Building2, 
  Camera, 
  X, 
  Image as ImageIcon,
  Search,
  ChevronDown,
  AlertCircle,
  Hash,
  Zap,
  AlertTriangle,
  Info,
  FilePlus,
  ArrowRightLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useERP } from '@/context/erp-context';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useFirestore, useUser, addDocumentNonBlocking, generateSequentialReference } from '@/firebase';
import { collection, serverTimestamp, addDoc, doc, writeBatch } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ComplaintPriority } from '@/lib/types/wissal';
import { compressImage } from '@/lib/image-utils';

interface ComplaintsHeaderProps {
  titleKey: 'all_complaints' | 'archived_complaints' | 'my_operations';
}

export function ComplaintsHeader({ titleKey }: ComplaintsHeaderProps) {
  const { t, permissions, lang, userProfile, dynamicDepartments } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [processingImages, setProcessingImages] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [channel, setChannel] = useState('');
  const [priority, setPriority] = useState<ComplaintPriority>('MEDIUM');
  const [description, setDescription] = useState('');
  const [referenceInfo, setReferenceInfo] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  // Search States
  const [catSearch, setCatSearch] = useState('');
  const [isCatOpen, setIsCatOpen] = useState(false);

  const isRtl = lang === 'ar';

  const allDepts = useMemo(() => {
    const system = [
      { id: 'customer_service', nameAr: 'خدمة العملاء', nameEn: 'Customer Service' },
      { id: 'call_center', nameAr: 'مركز الاتصال', nameEn: 'Call Center' }
    ];
    const dynamic = dynamicDepartments || [];
    const merged = new Map();
    system.forEach(s => merged.set(s.id, s));
    dynamic.forEach(d => merged.set(d.id, d));
    return Array.from(merged.values());
  }, [dynamicDepartments]);

  const selectedCategory = allDepts.find(d => d.id === categoryId);

  const filteredCategories = useMemo(() => {
    return allDepts.filter(c => 
      (c.nameAr || '').includes(catSearch) || 
      (c.nameEn || '').toLowerCase().includes(catSearch.toLowerCase())
    );
  }, [allDepts, catSearch]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 6) {
      toast({
        variant: "destructive",
        title: isRtl ? 'تجاوز الحد المسموح' : 'Limit Exceeded',
      });
      return;
    }
    setProcessingImages(true);
    try {
      const b64Images = await Promise.all(files.map(file => compressImage(file)));
      setAttachments(prev => [...prev, ...b64Images]);
    } catch (err) {
      console.error("File Processing Error:", err);
    } finally {
      setProcessingImages(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!firestore || !user) return;
    setLoading(true);

    try {
      const refNumber = await generateSequentialReference(firestore);
      const actorName = userProfile?.name || user.displayName || (isRtl ? 'موظف وصال' : 'Wissal Employee');

      const complaintData = {
        referenceNumber: refNumber,
        customerId: `EXT-${customerPhone.substring(0, 5)}`, 
        customerName,
        customerPhone,
        categoryId,
        typeId: 'manual-raised', 
        entryChannel: channel,
        status: 'NEW', // البلاغ جديد للقسم المحول له كما طلبت
        priority: priority,
        description,
        dynamicFields: {
          referenceInfo: referenceInfo
        },
        attachments, 
        assignedDepartment: categoryId, 
        createdBy: user.uid,
        involvedStaff: [user.uid], 
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const complaintRefPromise = addDoc(collection(firestore, 'complaints'), complaintData);
      
      const ref = await complaintRefPromise;
      
      // توثيق الحدث الأول: الرفع
      await addDoc(collection(firestore, 'complaints', ref.id, 'events'), {
        type: 'CREATE',
        actorId: user.uid,
        actorName: actorName,
        actorType: 'EMPLOYEE',
        descriptionAr: `تم تأسيس البلاغ يدوياً في النظام برقم مرجعي: ${refNumber}`,
        descriptionEn: `Complaint manually raised with Ref: ${refNumber}`,
        createdAt: serverTimestamp(),
      });

      // توثيق الحدث الثاني: التحويل الفوري
      await addDoc(collection(firestore, 'complaints', ref.id, 'events'), {
        type: 'TRANSFER',
        actorId: user.uid,
        actorName: actorName,
        actorType: 'EMPLOYEE',
        descriptionAr: `تم تحويل البلاغ فوراً للمراجعة الفنية في قسم: ${isRtl ? selectedCategory?.nameAr : selectedCategory?.nameEn}`,
        descriptionEn: `Immediately routed to technical dept: ${selectedCategory?.nameEn}`,
        createdAt: serverTimestamp(),
        metadata: { targetDept: categoryId }
      });

      // إرسال التنبيه
      await addDoc(collection(firestore, 'notifications'), {
        targetDepartment: categoryId,
        titleAr: `بلاغ وارد جديد: ${refNumber}`,
        titleEn: `New Incoming Ticket: ${refNumber}`,
        bodyAr: `قام الموظف ${actorName} بتسجيل بلاغ جديد وتوجيهه لقسمكم، الحالة: جديد.`,
        bodyEn: `Staff ${actorName} has registered and routed a new ticket to your department, Status: NEW.`,
        type: 'TRANSFER',
        complaintId: ref.id,
        isRead: false,
        createdAt: serverTimestamp()
      });

      setIsOpen(false);
      resetForm();
      toast({
        variant: "success",
        title: isRtl ? 'تم الرفع والتحويل' : 'Raised & Routed',
        description: isRtl ? `الرقم المرجعي: ${refNumber} (جديد للقسم)` : `Ref: ${refNumber} (NEW for Dept)`
      });
    } catch (err) {
      console.error("Save Error:", err);
      toast({
        variant: "destructive",
        title: isRtl ? "خطأ في النظام" : "System Error"
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCustomerName(''); setCustomerPhone(''); setCategoryId('');
    setChannel(''); setPriority('MEDIUM'); setDescription(''); setAttachments([]);
    setReferenceInfo(''); setCatSearch('');
  };

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center text-primary border border-primary/10">
          <FileText className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
            <span>{t('main')}</span>
            <span className="opacity-50">/</span>
            <span>{t('complaints_box')}</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">{t(titleKey)}</h1>
        </div>
      </div>

      {permissions.canCreate && (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="h-10 px-5 rounded-md bg-premium-gradient border-none font-black shadow-lg shadow-primary/20 gap-2 hover:scale-[1.02] active:scale-95 transition-all text-xs text-white">
              <Plus className="w-4 h-4" /> {t('new_complaint')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto bg-card border-none shadow-2xl p-0 rounded-xl transition-colors custom-scrollbar">
            <div className="bg-premium-gradient p-6 text-white relative shrink-0">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
              <div className={cn("relative z-10 flex flex-col", isRtl ? "text-right" : "text-left")}>
                <h2 className="text-xl font-black text-white">{t('new_complaint')}</h2>
                <p className="text-white/70 text-xs font-medium">{isRtl ? 'تسجيل بلاغ يدوي وتوجيهه للقسم المختص' : 'Register manual complaint and route to dept'}</p>
              </div>
            </div>
            
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                  <User className="w-3.5 h-3.5 text-primary" /> {t('customer')}
                </Label>
                <Input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder={t('full_name')} className="font-bold text-xs h-12 rounded-lg bg-muted/30 border-primary/5 focus:bg-background transition-all" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                  <Phone className="w-3.5 h-3.5 text-primary" /> {t('phone')}
                </Label>
                <Input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="7XXXXXXXX" className="ltr font-bold text-xs h-12 rounded-lg bg-muted/30 border-primary/5 focus:bg-background transition-all" />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                  <LayoutGrid className="w-3.5 h-3.5 text-primary" /> {t('service_domain')} (القسم المختص)
                </Label>
                <Popover open={isCatOpen} onOpenChange={setIsCatOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-lg bg-muted/30 border-primary/5 hover:bg-background transition-all">
                      {categoryId ? (isRtl ? selectedCategory?.nameAr : selectedCategory?.nameEn) : t('select_domain')}
                      <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl border-border bg-card" align="start">
                    <div className="p-2 border-b bg-muted/10">
                      <div className="relative">
                        <Search className={cn("absolute top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground", isRtl ? "right-2" : "left-2")} />
                        <Input className={cn("h-8 text-[11px] font-bold border-none bg-muted/20", isRtl ? "pr-7" : "pl-7")} placeholder={t('search_placeholder')} value={catSearch} onChange={e => setCatSearch(e.target.value)} />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto py-1 custom-scrollbar">
                      {filteredCategories.map(cat => (
                        <button key={cat.id} className={cn("w-full text-right px-3 py-2.5 text-[11px] font-bold hover:bg-primary/5 transition-colors", isRtl ? "text-right" : "text-left", categoryId === cat.id ? "bg-primary/5 text-primary" : "text-foreground")} onClick={() => { setCategoryId(cat.id); setIsCatOpen(false); }}>
                          {isRtl ? cat.nameAr : cat.nameEn}
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                  <Hash className="w-3.5 h-3.5 text-primary" /> {t('reference_info')}
                </Label>
                <Input 
                  value={referenceInfo} 
                  onChange={e => setReferenceInfo(e.target.value)} 
                  placeholder={t('reference_info_placeholder')} 
                  className="font-bold text-xs h-12 rounded-lg bg-muted/30 border-primary/5 focus:bg-background transition-all" 
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-primary" /> {t('entry_channel')}
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  <ChannelButton active={channel === 'WHATSAPP'} onClick={() => setChannel('WHATSAPP')} icon={MessageCircle} label={t('channel_whatsapp')} />
                  <ChannelButton active={channel === 'CALL'} onClick={() => setChannel('CALL')} icon={Phone} label={t('channel_call')} />
                  <ChannelButton active={channel === 'BRANCH'} onClick={() => setChannel('BRANCH')} icon={Building2} label={t('channel_branch')} />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                   <Zap className="w-3.5 h-3.5 text-primary" /> {t('priority')}
                </Label>
                <div className="grid grid-cols-4 gap-2">
                   <PriorityButton active={priority === 'CRITICAL'} onClick={() => setPriority('CRITICAL')} color="red" icon={AlertTriangle} label={t('critical')} />
                   <PriorityButton active={priority === 'HIGH'} onClick={() => setPriority('HIGH')} color="orange" icon={Zap} label={t('high')} />
                   <PriorityButton active={priority === 'MEDIUM'} onClick={() => setPriority('MEDIUM')} color="blue" icon={Check} label={t('medium')} />
                   <PriorityButton active={priority === 'LOW'} onClick={() => setPriority('LOW')} color="slate" icon={ChevronDown} label={t('low')} />
                </div>
              </div>

              <div className="md:col-span-2 space-y-2">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'وصف وتفاصيل البلاغ' : 'Complaint Details'}
                </Label>
                <Textarea value={description} onChange={e => setDescription(e.target.value)} className="min-h-[120px] font-medium text-xs resize-none rounded-lg bg-muted/30 border-primary/5 focus:bg-background transition-all p-4" placeholder={t('description_placeholder')} />
              </div>

              <div className="md:col-span-2 space-y-3">
                <Label className="text-[10px] font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <ImageIcon className="w-3.5 h-3.5 text-primary" /> {t('attachments')} (Max 6)
                </Label>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {attachments.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border group shadow-sm">
                      <img src={img} alt="attachment" className="w-full h-full object-cover" />
                      <button onClick={() => removeAttachment(idx)} className="absolute top-1 right-1 p-1 bg-destructive/80 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"><X className="w-3 h-3" /></button>
                    </div>
                  ))}
                  {attachments.length < 6 && (
                    <button onClick={() => fileInputRef.current?.click()} className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-primary/10 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-all text-primary/40 group active:scale-95">
                      <Camera className="w-6 h-6 mb-1 group-hover:scale-110 transition-transform" />
                      <span className="text-[8px] font-black uppercase">{t('add')}</span>
                    </button>
                  )}
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleFileChange} />
              </div>
            </div>

            <DialogFooter className="p-6 bg-muted/20 border-t gap-3 shrink-0 flex flex-row justify-end transition-colors">
              <Button variant="ghost" onClick={() => setIsOpen(false)} className="font-bold text-xs h-11 px-8 rounded-lg hover:bg-muted/50 transition-all">{t('cancel')}</Button>
              <Button className="bg-premium-gradient border-none font-black px-12 shadow-lg shadow-primary/20 h-11 text-xs text-white rounded-lg active:scale-95 transition-all" onClick={handleCreate} disabled={loading || processingImages || !customerName || !categoryId || !description || !channel}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <div className="flex items-center gap-2"><Check className="w-4 h-4" /> {t('save')}</div>}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function ChannelButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center justify-center gap-2 p-3 rounded-lg border transition-all text-center group", active ? "bg-primary/10 border-primary text-primary shadow-inner" : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50")}>
      <Icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", active ? "text-primary" : "text-muted-foreground")} />
      <span className="text-[9px] font-black uppercase tracking-tighter">{label}</span>
    </button>
  );
}

function PriorityButton({ active, onClick, icon: Icon, label, color }: any) {
  const colorMap: Record<string, string> = {
    red: "text-destructive border-destructive/20 bg-destructive/5",
    orange: "text-orange-500 border-orange-500/20 bg-orange-500/5",
    blue: "text-blue-500 border-blue-500/20 bg-blue-500/5",
    slate: "text-slate-500 border-slate-500/20 bg-slate-500/5",
  };
  const activeColorMap: Record<string, string> = {
    red: "bg-destructive text-white border-destructive shadow-md",
    orange: "bg-orange-500 text-white border-orange-500 shadow-md",
    blue: "bg-blue-500 text-white border-blue-500 shadow-md",
    slate: "bg-slate-500 text-white border-slate-500 shadow-md",
  };
  return (
    <button onClick={onClick} className={cn("flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg border transition-all text-center group", active ? activeColorMap[color] : colorMap[color])}>
      <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
      <span className="text-[8px] font-black uppercase tracking-tighter">{label}</span>
    </button>
  );
}
