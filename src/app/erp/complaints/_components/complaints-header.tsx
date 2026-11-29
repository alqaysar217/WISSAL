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
  Smartphone, 
  MessageCircle, 
  Building2, 
  Camera, 
  X, 
  Image as ImageIcon,
  Search,
  ChevronDown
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
import { COMPLAINT_CATEGORIES } from '@/lib/constants/categories';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

export function ComplaintsHeader() {
  const { t, permissions, lang } = useERP();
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
  const [typeId, setTypeId] = useState('');
  const [channel, setChannel] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  // Search States for Selects
  const [catSearch, setCatSearch] = useState('');
  const [typeSearch, setTypeSearch] = useState('');
  const [isCatOpen, setIsCatOpen] = useState(false);
  const [isTypeOpen, setIsTypeOpen] = useState(false);

  const isRtl = lang === 'ar';

  const selectedCategory = COMPLAINT_CATEGORIES.find(c => c.id === categoryId);

  const filteredCategories = useMemo(() => {
    return COMPLAINT_CATEGORIES.filter(c => 
      c.nameAr.includes(catSearch) || 
      c.nameEn.toLowerCase().includes(catSearch.toLowerCase())
    );
  }, [catSearch]);

  const filteredTypes = useMemo(() => {
    if (!selectedCategory) return [];
    return selectedCategory.types.filter(t => 
      t.nameAr.includes(typeSearch) || 
      t.nameEn.toLowerCase().includes(typeSearch.toLowerCase())
    );
  }, [selectedCategory, typeSearch]);

  // محرك ضغط الصور الذكي لضمان الحفظ في قاعدة البيانات بنجاح
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800; // حجم مثالي للمستندات المصرفية
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          // الضغط بصيغة JPEG بجودة متوازنة لتقليل الحجم مع الحفاظ على الوضوح
          const dataUrl = canvas.toDataURL('image/jpeg', 0.5);
          resolve(dataUrl);
        };
        img.onerror = reject;
      };
      reader.onerror = reject;
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 6) {
      toast({
        variant: "destructive",
        title: lang === 'ar' ? 'تجاوز الحد المسموح' : 'Limit Exceeded',
        description: lang === 'ar' ? 'لا يمكن إضافة أكثر من 6 صور' : 'Cannot add more than 6 images',
      });
      return;
    }

    setProcessingImages(true);
    try {
      const processedImages = await Promise.all(files.map(file => compressImage(file)));
      setAttachments(prev => [...prev, ...processedImages]);
      toast({
        title: lang === 'ar' ? 'تمت معالجة الصور' : 'Images Processed',
        description: lang === 'ar' ? 'تم ضغط الصور وتجهيزها للحفظ بنجاح' : 'Images compressed and ready to save',
      });
    } catch (err) {
      console.error("Compression Error:", err);
      toast({
        variant: "destructive",
        title: lang === 'ar' ? 'خطأ في معالجة الصور' : 'Processing Error',
        description: lang === 'ar' ? 'حدث خطأ أثناء محاولة ضغط الصور' : 'Failed to compress selected images',
      });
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
        employeeName: user.displayName || 'موظف وصال',
      });

      toast({
        title: lang === 'ar' ? 'تم الحفظ بنجاح' : 'Saved Successfully',
        description: lang === 'ar' ? `رقم البلاغ الجديد هو: ${refNumber}` : `New complaint reference: ${refNumber}`,
      });

      setIsOpen(false);
      resetForm();
    } catch (e) {
      console.error('Firestore Save Error:', e);
      toast({
        variant: "destructive",
        title: lang === 'ar' ? 'خطأ في الحفظ' : 'Save Error',
        description: lang === 'ar' ? 'تعذر حفظ البيانات في السحابة، يرجى المحاولة لاحقاً' : 'Failed to save data, please try again',
      });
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
    setCatSearch('');
    setTypeSearch('');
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

                  {/* Searchable Domain */}
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <LayoutGrid className="w-3.5 h-3.5 text-primary" /> {lang === 'ar' ? 'مجال الخدمة' : 'Service Domain'}
                    </Label>
                    <Popover open={isCatOpen} onOpenChange={setIsCatOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-lg bg-muted/30 border-primary/5">
                          {categoryId ? (lang === 'ar' ? selectedCategory?.nameAr : selectedCategory?.nameEn) : (lang === 'ar' ? 'ابحث في المجالات...' : 'Search domains...')}
                          <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl" align="start">
                        <div className="p-2 border-b bg-muted/10">
                          <div className="relative">
                            <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                            <Input 
                              className="h-8 pr-7 text-[11px] font-bold" 
                              placeholder={lang === 'ar' ? 'اكتب للبحث عن مجال...' : 'Type to search domain...'}
                              value={catSearch}
                              onChange={e => setCatSearch(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="max-h-60 overflow-y-auto py-1">
                          {filteredCategories.map(cat => (
                            <button
                              key={cat.id}
                              className={cn(
                                "w-full text-right px-3 py-2 text-[11px] font-bold hover:bg-primary/5 transition-colors",
                                categoryId === cat.id ? "bg-primary/5 text-primary" : "text-foreground"
                              )}
                              onClick={() => {
                                setCategoryId(cat.id);
                                setTypeId('');
                                setIsCatOpen(false);
                              }}
                            >
                              {lang === 'ar' ? cat.nameAr : cat.nameEn}
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>

                  {/* Searchable Type */}
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                      <Check className="w-3.5 h-3.5 text-primary" /> {t('type')}
                    </Label>
                    <Popover open={isTypeOpen} onOpenChange={setIsTypeOpen}>
                      <PopoverTrigger asChild>
                        <Button 
                          variant="outline" 
                          disabled={!categoryId}
                          className="w-full h-12 justify-between font-bold text-xs rounded-lg bg-muted/30 border-primary/5 disabled:opacity-50"
                        >
                          {typeId ? (lang === 'ar' ? selectedCategory?.types.find(t => t.id === typeId)?.nameAr : selectedCategory?.types.find(t => t.id === typeId)?.nameEn) : (lang === 'ar' ? 'ابحث في الأنواع...' : 'Search types...')}
                          <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl" align="start">
                        <div className="p-2 border-b bg-muted/10">
                          <div className="relative">
                            <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                            <Input 
                              className="h-8 pr-7 text-[11px] font-bold" 
                              placeholder={lang === 'ar' ? 'اكتب للبحث عن نوع...' : 'Type to search type...'}
                              value={typeSearch}
                              onChange={e => setTypeSearch(e.target.value)}
                            />
                          </div>
                        </div>
                        <div className="max-h-60 overflow-y-auto py-1">
                          {filteredTypes.map(type => (
                            <button
                              key={type.id}
                              className={cn(
                                "w-full text-right px-3 py-2 text-[11px] font-bold hover:bg-primary/5 transition-colors",
                                typeId === type.id ? "bg-primary/5 text-primary" : "text-foreground"
                              )}
                              onClick={() => {
                                setTypeId(type.id);
                                setIsTypeOpen(false);
                              }}
                            >
                              {lang === 'ar' ? type.nameAr : type.nameEn}
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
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
                          disabled={processingImages}
                          className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-primary/10 rounded-lg hover:border-primary/30 hover:bg-primary/5 transition-all text-primary/40 hover:text-primary disabled:opacity-50"
                        >
                          {processingImages ? (
                            <Loader2 className="w-6 h-6 animate-spin" />
                          ) : (
                            <>
                              <Camera className="w-6 h-6 mb-1" />
                              <span className="text-[8px] font-black uppercase">{t('add')}</span>
                            </>
                          )}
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

                <div className="px-8 pb-4">
                  {processingImages && (
                    <div className="text-[10px] text-primary font-bold animate-pulse flex items-center gap-2">
                       <Loader2 className="w-3 h-3 animate-spin" /> {lang === 'ar' ? 'جاري ضغط ومعالجة الصور لضمان الحفظ...' : 'Processing and compressing images...'}
                    </div>
                  )}
                </div>

                <DialogFooter className="p-6 bg-muted/20 border-t gap-3 shrink-0">
                  <Button variant="ghost" onClick={() => setIsOpen(false)} className="font-bold text-xs h-11 px-6">{t('cancel')}</Button>
                  <Button 
                    className="bg-premium-gradient border-none font-bold px-10 shadow-lg shadow-primary/20 h-11 text-xs text-white" 
                    onClick={handleCreate} 
                    disabled={loading || processingImages || !customerName || !categoryId || !typeId || !description || !channel}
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
