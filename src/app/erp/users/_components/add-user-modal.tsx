'use client';

import { useState } from 'react';
import { 
  UserCheck, 
  User, 
  Building2, 
  ShieldCheck, 
  Camera, 
  ChevronDown, 
  Search,
  Key,
  Loader2
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { PermissionTable } from './permission-table';

interface AddUserModalProps {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}

const departmentsList = [
  'it', 'customer_service', 'finance', 'accounts', 'app', 'wallets', 'transfers', 'cards', 
  'financing', 'security', 'branches', 'hr', 'agents', 'call_center', 'compliance'
];

const rolesList = ['top_management', 'manager', 'employee'];

export function AddUserModal({ isOpen, setIsOpen }: AddUserModalProps) {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('basic');
  const [isSaving, setIsSaving] = useState(false);
  const isRtl = lang === 'ar';

  const [selectedDept, setSelectedDept] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [deptSearch, setDeptSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');
  const [isDeptOpen, setIsDeptOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast({ title: t('save'), description: isRtl ? 'تم حفظ بيانات الموظف والصلاحيات بنجاح' : 'Staff data and permissions saved successfully' });
      setIsOpen(false);
    }, 1000);
  };

  const handleResetPassword = () => {
    toast({ title: t('reset_pass_link'), description: isRtl ? 'تم إرسال رابط إعادة التعيين للبريد الإلكتروني' : 'Reset link sent to email address' });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 border-none shadow-2xl rounded-2xl bg-card overflow-hidden">
        {/* Header - Fixed */}
        <div className="bg-premium-gradient p-6 text-white relative shrink-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <DialogHeader className="relative z-10">
             <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 shadow-xl">
                  <UserCheck className="w-8 h-8 text-white" />
                </div>
                <div className={cn(isRtl ? "text-right" : "text-left")}>
                  <DialogTitle className="text-2xl font-black">{t('add_user')}</DialogTitle>
                  <DialogDescription className="text-white/70 font-medium">{t('add_user_desc')}</DialogDescription>
                </div>
             </div>
          </DialogHeader>
        </div>
        
        {/* Main Tabs - Content scrollable independently */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-1 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="px-8 border-b bg-muted/20 shrink-0">
             <TabsList className="bg-transparent border-none h-14 p-0 gap-8 justify-start">
                <TabsTrigger value="basic" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-xs font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                  <User className="w-4 h-4" /> {isRtl ? 'المعلومات الشخصية والأمان' : 'Basic Info & Security'}
                </TabsTrigger>
                <TabsTrigger value="employment" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-xs font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                  <Building2 className="w-4 h-4" /> {isRtl ? 'التعيين الوظيفي' : 'Employment'}
                </TabsTrigger>
                <TabsTrigger value="permissions" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-xs font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                  <ShieldCheck className="w-4 h-4" /> {t('permission_matrix')}
                </TabsTrigger>
             </TabsList>
          </div>

          {/* This container handles the vertical scrolling for all tabs content */}
          <div className="flex-1 overflow-y-auto min-h-0 bg-slate-50/30 custom-scrollbar">
             <div className="p-8 pb-16">
               <TabsContent value="basic" className="m-0 animate-in fade-in slide-in-from-bottom-2 duration-300 outline-none">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                     <div className="md:col-span-3 flex flex-col items-center gap-4">
                        <div className="relative group cursor-pointer">
                           <Avatar className="w-36 h-36 rounded-2xl border-4 border-white shadow-sm hover:brightness-90 transition-all overflow-hidden bg-muted">
                             <AvatarFallback className="bg-muted text-muted-foreground"><User className="w-16 h-12" /></AvatarFallback>
                           </Avatar>
                           <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-2xl">
                              <Camera className="w-10 h-10 text-white" />
                           </div>
                        </div>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('profile_photo')}</span>
                     </div>
                     <div className="md:col-span-9 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2">
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('full_name')}</Label>
                              <Input placeholder={t('full_name')} className="h-12 rounded-xl font-bold bg-white border-primary/5 shadow-sm" />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('email')}</Label>
                              <Input placeholder="example@bindowal.com" className="h-12 rounded-xl font-bold ltr text-left bg-white border-primary/5 shadow-sm" />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('phone')}</Label>
                              <Input placeholder="7XXXXXXXX" className="h-12 rounded-xl font-bold ltr text-left bg-white border-primary/5 shadow-sm" />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('password')}</Label>
                              <div className="flex gap-2">
                                 <Input type="password" placeholder="••••••••" className="h-12 rounded-xl font-bold bg-white border-primary/5 shadow-sm" />
                                 <Button variant="outline" className="h-12 rounded-xl border-primary/10 gap-2 shrink-0 text-primary font-bold text-xs" onClick={handleResetPassword}>
                                    <Key className="w-4 h-4" /> {isRtl ? 'إرسال رابط' : 'Send Link'}
                                 </Button>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </TabsContent>

               <TabsContent value="employment" className="m-0 animate-in fade-in slide-in-from-bottom-2 duration-300 outline-none">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('departments')}</Label>
                        <Popover open={isDeptOpen} onOpenChange={setIsDeptOpen}>
                           <PopoverTrigger asChild>
                             <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-xl bg-white border-primary/5 shadow-sm">
                               {selectedDept ? t(selectedDept as any) : t('select_dept')}
                               <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                             </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl border-none" align="start">
                             <div className="p-2 border-b bg-muted/10">
                               <div className="relative">
                                 <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                                 <Input className="h-8 pr-7 text-[11px] font-bold" placeholder={t('search_placeholder')} value={deptSearch} onChange={e => setDeptSearch(e.target.value)} />
                               </div>
                             </div>
                             <div className="max-h-60 overflow-y-auto py-1">
                               {departmentsList.filter(d => t(d as any).includes(deptSearch)).map(dept => (
                                 <button key={dept} className={cn("w-full text-right px-3 py-2 text-[11px] font-bold hover:bg-primary/5 transition-colors", selectedDept === dept ? "bg-primary/5 text-primary" : "text-foreground")} onClick={() => { setSelectedDept(dept); setIsDeptOpen(false); }}>
                                   {t(dept as any)}
                                 </button>
                               ))}
                             </div>
                           </PopoverContent>
                        </Popover>
                     </div>
                     <div className="space-y-2">
                        <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('roles')}</Label>
                        <Popover open={isRoleOpen} onOpenChange={setIsRoleOpen}>
                           <PopoverTrigger asChild>
                             <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-xl bg-white border-primary/5 shadow-sm">
                               {selectedRole ? t(selectedRole as any) : t('select_role')}
                               <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                             </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl border-none" align="start">
                             <div className="p-2 border-b bg-muted/10">
                               <div className="relative">
                                 <Search className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                                 <Input className="h-8 pr-7 text-[11px] font-bold" placeholder={t('search_placeholder')} value={roleSearch} onChange={e => setRoleSearch(e.target.value)} />
                               </div>
                             </div>
                             <div className="max-h-60 overflow-y-auto py-1">
                               {rolesList.filter(r => t(r as any).includes(roleSearch)).map(role => (
                                 <button key={role} className={cn("w-full text-right px-3 py-2 text-[11px] font-bold hover:bg-primary/5 transition-colors", selectedRole === role ? "bg-primary/5 text-primary" : "text-foreground")} onClick={() => { setSelectedRole(role); setIsRoleOpen(false); }}>
                                   {t(role as any)}
                                 </button>
                               ))}
                             </div>
                           </PopoverContent>
                        </Popover>
                     </div>
                  </div>
               </TabsContent>

               <TabsContent value="permissions" className="m-0 animate-in fade-in slide-in-from-bottom-2 duration-300 outline-none">
                  <PermissionTable />
               </TabsContent>
             </div>
          </div>

          {/* Footer - Fixed */}
          <DialogFooter className="p-6 md:p-8 bg-muted/20 border-t gap-3 shrink-0">
             <Button variant="ghost" onClick={() => setIsOpen(false)} className="h-12 px-8 font-black text-xs hover:bg-muted/50 rounded-xl transition-all">{t('cancel')}</Button>
             <Button onClick={handleSave} disabled={isSaving} className="h-12 px-12 bg-premium-gradient border-none font-black text-xs shadow-lg shadow-primary/20 text-white rounded-xl hover:scale-[1.02] active:scale-95 transition-all">
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : t('save_and_complete')}
             </Button>
          </DialogFooter>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
