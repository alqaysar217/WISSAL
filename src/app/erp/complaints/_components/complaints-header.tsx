'use client';

import { useState } from 'react';
import { Plus, FileText, Check, Loader2, User, Phone, LayoutGrid } from 'lucide-react';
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

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [typeId, setTypeId] = useState('');
  const [description, setDescription] = useState('');

  const selectedCategory = COMPLAINT_CATEGORIES.find(c => c.id === categoryId);
  const isRtl = lang === 'ar';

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
        status: 'NEW',
        priority: 'MEDIUM',
        description,
        dynamicFields: {},
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        createdBy: user.uid,
        entryChannel: 'ERP_DIRECT'
      });

      setIsOpen(false);
      // Reset form
      setCustomerName('');
      setCustomerPhone('');
      setCategoryId('');
      setTypeId('');
      setDescription('');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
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
              <DialogContent className="max-w-2xl bg-card border-none shadow-2xl overflow-hidden rounded-xl">
                <div className="bg-premium-gradient p-6 text-white relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                  <DialogHeader className="relative z-10">
                    <DialogTitle className="text-xl font-black text-white">{t('new_complaint')}</DialogTitle>
                    <DialogDescription className="text-white/70 text-xs">
                      {lang === 'ar' ? 'تسجيل بلاغ جديد بالنيابة عن العميل (كول سنتر / زيارة فرع)' : 'Register a new complaint on behalf of a customer (Call Center / Branch Visit)'}
                    </DialogDescription>
                  </DialogHeader>
                </div>
                
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6" dir={isRtl ? 'rtl' : 'ltr'}>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase flex items-center gap-2">
                      <User className="w-3 h-3 text-primary" /> {t('customer')}
                    </Label>
                    <Input 
                      value={customerName} 
                      onChange={e => setCustomerName(e.target.value)} 
                      placeholder={lang === 'ar' ? 'اسم العميل الكامل' : 'Full Customer Name'} 
                      className="font-bold text-xs h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase flex items-center gap-2">
                      <Phone className="w-3 h-3 text-primary" /> {t('phone')}
                    </Label>
                    <Input 
                      value={customerPhone} 
                      onChange={e => setCustomerPhone(e.target.value)} 
                      placeholder="7XXXXXXXX" 
                      className="ltr font-bold text-xs h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase flex items-center gap-2">
                      <LayoutGrid className="w-3 h-3 text-primary" /> {lang === 'ar' ? 'مجال الخدمة' : 'Service Domain'}
                    </Label>
                    <Select value={categoryId} onValueChange={setCategoryId} dir={isRtl ? 'rtl' : 'ltr'}>
                      <SelectTrigger className="h-11 font-bold text-xs">
                        <SelectValue placeholder={lang === 'ar' ? 'اختر المجال...' : 'Select Category...'} />
                      </SelectTrigger>
                      <SelectContent>
                        {COMPLAINT_CATEGORIES.map(cat => (
                          <SelectItem key={cat.id} value={cat.id} className="font-bold text-xs">{lang === 'ar' ? cat.nameAr : cat.nameEn}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase flex items-center gap-2">
                      <Check className="w-3 h-3 text-primary" /> {t('type')}
                    </Label>
                    <Select value={typeId} onValueChange={setTypeId} dir={isRtl ? 'rtl' : 'ltr'} disabled={!categoryId}>
                      <SelectTrigger className="h-11 font-bold text-xs">
                        <SelectValue placeholder={lang === 'ar' ? 'حدد نوع المشكلة...' : 'Select Type...'} />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedCategory?.types.map(type => (
                          <SelectItem key={type.id} value={type.id} className="font-bold text-xs">{lang === 'ar' ? type.nameAr : type.nameEn}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-[10px] font-black uppercase flex items-center gap-2">
                      <FileText className="w-3 h-3 text-primary" /> {lang === 'ar' ? 'وصف وتفاصيل البلاغ' : 'Complaint Details'}
                    </Label>
                    <Textarea 
                      value={description} 
                      onChange={e => setDescription(e.target.value)} 
                      className="min-h-[120px] font-medium text-xs resize-none" 
                      placeholder={lang === 'ar' ? 'اشرح هنا ما ذكره العميل بالتفصيل...' : 'Detailed description of the customer issue...'} 
                    />
                  </div>
                </div>

                <DialogFooter className="p-6 bg-muted/20 border-t gap-2">
                  <Button variant="ghost" onClick={() => setIsOpen(false)} className="font-bold text-xs">{t('cancel')}</Button>
                  <Button 
                    className="bg-premium-gradient border-none font-bold px-8 shadow-lg shadow-primary/20 h-11 text-xs" 
                    onClick={handleCreate} 
                    disabled={loading || !customerName || !categoryId || !typeId || !description}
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
