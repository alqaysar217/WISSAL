'use client';

import { useState, useRef } from 'react';
import { 
  Plus, 
  FileText, 
  Check, 
  Loader2, 
  User, 
  Phone, 
  LayoutGrid, 
  Smartphone, 
  MessageCircle, 
  Building2, 
  Camera, 
  X, 
  Image as ImageIcon 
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';

export function ComplaintsHeader() {
  const { t, permissions, lang } = useERP();
  const { user } = useUser();
  const firestore = useFirestore();

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [typeId, setTypeId] = useState('');
  const [channel, setChannel] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  const selectedCategory = COMPLAINT_CATEGORIES.find(c => c.id === categoryId);
  const isRtl = lang === 'ar';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 6) {
      alert(lang === 'ar' ? 'لا يمكن إضافة أكثر من 6 صور' : 'Cannot add more than 6 images');
      return;
    }

    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachments(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreate = async () => {
    if (!firestore || !user) return;
    setLoading(true);

    const refNumber = `WD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      await addDoc(collection(firestore, 'complaints'), {
        referenceNumber: refNumber,
        customerId: `EMP-${user.uid.substring(0, 5)}`,
        customerName,
        customerPhone,
        categoryId,
        typeId,
        entryChannel: channel,
        status: 'NEW',
        priority: selectedCategory?.types.find(t => t.id === typeId)?.defaultPriority || 'MEDIUM',
        description,
        dynamicFields: {},
        attachments,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
      });

      setIsOpen(false);
      resetForm();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCustomerName('');
    setCustomerPhone('');
    setCategoryId('');
    setTypeId('');
    setChannel('');
    setDescription('');
    setAttachments([]);
  };

  return (
    <div className="space-y-6">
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
            <h1 className="text-2xl font-black tracking-tight text-foreground">
              {t('all_complaints')}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          {permissions.canCreate && (
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <Button className="flex-1 md:flex-none h-10 px-5 rounded-md bg-premium-gradient border-none font-bold shadow-lg shadow-primary/20 gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs text-white">
                  <Plus className="w-4 h-4" /> {t('add')}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto bg-card border-none shadow-2xl p-0 rounded-xl">
                <div className="bg-premium-gradient p-6 text-white relative shrink-0">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                  {/* Reversing text alignment here: text-left in Arabic, text-right in English */}
                  <DialogHeader className={cn("relative z-10", isRtl ? "text-left" : "text-right")}>
                    <DialogTitle className="text-xl font-black text-white">{t('new_complaint')}</DialogTitle>
                    <DialogDescription className="text-white/70 text-xs font-medium">
                      {t('new_complaint_desc')}
                    </DialogDescription>
                  </DialogHeader>
                </div>
                
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
                  {/* Customer Info */}
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <User className="w-3.5 h-3.5 text-primary" /> {t('customer')}
                    </Label>
                    <Input 
                      value={customerName} 
                      onChange={e => setCustomerName(e.target.value)} 
                      placeholder={lang === 'ar' ? 'اسم العميل الكامل' : 'Full Customer Name'} 
                      className="font-bold text-xs h-12 rounded-lg bg-muted/30 border-primary/5 focus:bg-background transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-3.5 h-3.5 text-primary" /> {t('phone')}
                    </Label>
                    <Input 
                      value={customerPhone} 
                      onChange={e => setCustomerPhone(e.target.value)} 
                      placeholder="7XXXXXXXX" 
                      className="ltr font-bold text-xs h-12 rounded-lg bg-muted/30 border-primary/5 focus:bg-background transition-all"
                    />
                  </div>

                  {/* Domain & Type */}
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <LayoutGrid className="w-3.5 h-3.5 text-primary" /> {lang === 'ar' ? 'مجال الخدمة' : 'Service Domain'}
                    </Label>
                    <Select value={categoryId} onValueChange={setCategoryId} dir={isRtl ? 'rtl' : 'ltr'}>
                      <SelectTrigger className="h-12 font-bold text-xs rounded-lg bg-muted/30 border-primary/5">
                        <SelectValue placeholder={lang === 'ar' ? 'اختر المجال...' : 'Select Category...'} />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                        {COMPLAINT_CATEGORIES.map(cat => (
                          <SelectItem key={cat.id} value={cat.id} className="font-bold text-xs">{lang === 'ar' ? cat.nameAr : cat.nameEn}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <Check className="w-3.5 h-3.5 text-primary" /> {t('type')}
                    </Label>
                    <Select value={typeId} onValueChange={setTypeId} dir={isRtl ? 'rtl' : 'ltr'} disabled={!categoryId}>
                      <SelectTrigger className="h-12 font-bold text-xs rounded-lg bg-muted/30 border-primary/5">
                        <SelectValue placeholder={lang === 'ar' ? 'حدد نوع المشكلة...' : 'Select Type...'} />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                        {selectedCategory?.types.map(type => (
                          <SelectItem key={type.id} value={type.id} className="font-bold text-xs">{lang === 'ar' ? type.nameAr : type.nameEn}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Channel Selection */}
                  <div className="space-y-2 md:col-span-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <Smartphone className="w-3.5 h-3.5 text-primary" /> {t('entry_channel')}
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <ChannelButton 
                        active={channel === 'APP'} 
                        onClick={() => setChannel('APP')} 
                        icon={Smartphone} 
                        label={t('channel_app')} 
                      />
                      <ChannelButton 
                        active={channel === 'WHATSAPP'} 
                        onClick={() => setChannel('WHATSAPP')} 
                        icon={MessageCircle} 
                        label={t('channel_whatsapp')} 
                      />
                      <ChannelButton 
                        active={channel === 'CALL'} 
                        onClick={() => setChannel('CALL')} 
                        icon={Phone} 
                        label={t('channel_call')} 
                      />
                      <ChannelButton 
                        active={channel === 'BRANCH'} 
                        onClick={() => setChannel('BRANCH')} 
                        icon={Building2} 
                        label={t('channel_branch')} 
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <FileText className="w-3.5 h-3.5 text-primary" /> {lang === 'ar' ? 'وصف وتفاصيل البلاغ' : 'Complaint Details'}
                    </Label>
                    <Textarea 
                      value={description} 
                      onChange={e => setDescription(e.target.value)} 
                      className="min-h-[120px] font-medium text-xs resize-none rounded-lg bg-muted/30 border-primary/5 focus:bg-background transition-all" 
                      placeholder={t('description_placeholder')} 
                    />
                  </div>

                  {/* Attachments */}
                  <div className="md:col-span-2 space-y-3">
                    <div className="flex justify-between items-center">
                      <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                        <ImageIcon className="w-3.5 h-3.5 text-primary" /> {t('attachments')}
                      </Label>
                      <span className="text-[9px] font-bold text-muted-foreground opacity-60">{attachments.length}/6</span>
                    </div>
                    
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                      {attachments.map((img, idx) => (
                        <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-border shadow-sm group">
                          <img src={img} alt="attachment" className="w-full h-full object-cover" />
                          <button 
                            onClick={() => removeAttachment(idx)}
                            className="absolute top-1 right-1 p-1 bg-destructive/80 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                      {attachments.length < 6 && (
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-primary/10 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-all text-primary/40 hover:text-primary"
                        >
                          <Camera className="w-6 h-6 mb-1" />
                          <span className="text-[8px] font-black uppercase">{t('add')}</span>
                        </button>
                      )}
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      multiple 
                      onChange={handleFileChange} 
                    />
                  </div>
                </div>

                <DialogFooter className="p-6 bg-muted/20 border-t gap-3 shrink-0">
                  <Button variant="ghost" onClick={() => setIsOpen(false)} className="font-bold text-xs h-11 px-6">{t('cancel')}</Button>
                  <Button 
                    className="bg-premium-gradient border-none font-bold px-10 shadow-lg shadow-primary/20 h-11 text-xs" 
                    onClick={handleCreate} 
                    disabled={loading || !customerName || !categoryId || !typeId || !description || !channel}
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4" /> {t('save')}
                      </div>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </div>
  );
}

function ChannelButton({ active, onClick, icon: Icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-3 rounded-lg border transition-all text-center",
        active 
          ? "bg-primary/10 border-primary text-primary shadow-inner ring-2 ring-primary/5" 
          : "bg-muted/30 border-transparent text-muted-foreground hover:bg-muted/50"
      )}
    >
      <Icon className={cn("w-5 h-5", active ? "text-primary" : "text-muted-foreground")} />
      <span className="text-[9px] font-black uppercase tracking-tighter">{label}</span>
    </button>
  );
}
