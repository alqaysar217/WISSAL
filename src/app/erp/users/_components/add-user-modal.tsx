
'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  UserCheck, 
  User, 
  Building2, 
  ShieldCheck, 
  Camera, 
  ChevronDown, 
  Search,
  Key,
  Loader2,
  X,
  Edit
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { PermissionTable } from './permission-table';

// Firebase Imports
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, serverTimestamp, collection, query } from 'firebase/firestore';
import { firebaseConfig } from '@/firebase/config';
import { useFirestore, useCollection, useMemoFirebase, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';

interface AddUserModalProps {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
  userToEdit?: any;
}

// Simplified Roles List
const rolesList = ['ADMIN', 'MANAGER', 'EMPLOYEE'];

export function AddUserModal({ isOpen, setIsOpen, userToEdit }: AddUserModalProps) {
  const { t, lang } = useERP();
  const { toast } = useToast();
  const firestore = useFirestore();
  
  const [activeTab, setActiveTab] = useState('basic');
  const [isSaving, setIsSaving] = useState(false);
  const isRtl = lang === 'ar';
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [permissions, setPermissions] = useState<Record<string, boolean>>({});

  // UI Search States
  const [deptSearch, setDeptSearch] = useState('');
  const [roleSearch, setRoleSearch] = useState('');
  const [isDeptOpen, setIsDeptOpen] = useState(false);
  const [isRoleOpen, setIsRoleOpen] = useState(false);

  // Dynamic Departments from Firestore
  const deptsQuery = useMemoFirebase(() => collection(firestore, 'departments'), [firestore]);
  const { data: departments } = useCollection(deptsQuery);

  // Load user data if editing
  useEffect(() => {
    if (userToEdit) {
      setName(userToEdit.name || '');
      setEmail(userToEdit.email || '');
      setPhone(userToEdit.phone || '');
      setPassword(''); 
      setPhotoPreview(userToEdit.photoURL || null);
      setSelectedDept(userToEdit.department || '');
      setSelectedRole(userToEdit.role?.toUpperCase() || '');
      setPermissions(userToEdit.permissions || {});
    } else {
      resetForm();
    }
  }, [userToEdit, isOpen]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!name || !email || (!userToEdit && !password) || !selectedRole || !selectedDept) {
      toast({ 
        variant: "destructive", 
        title: isRtl ? "بيانات ناقصة" : "Missing Data",
        description: isRtl ? "يرجى تعبئة كافة الحقول المطلوبة" : "Please fill all required fields"
      });
      return;
    }

    setIsSaving(true);

    try {
      if (userToEdit) {
        // Edit Mode: Update existing Firestore document
        const userDocRef = doc(firestore, 'users', userToEdit.id);
        updateDocumentNonBlocking(userDocRef, {
          name,
          phone,
          role: selectedRole.toUpperCase(),
          department: selectedDept,
          photoURL: photoPreview,
          permissions: permissions,
          updatedAt: serverTimestamp()
        });
        
        toast({ 
          title: isRtl ? "تم التحديث" : "Updated", 
          description: isRtl ? "تم تحديث بيانات الموظف بنجاح" : "Staff data updated successfully" 
        });
      } else {
        // Create Mode: Authentication + Firestore
        const secondaryApp = getApps().find(a => a.name === 'secondary-creation') || initializeApp(firebaseConfig, 'secondary-creation');
        const secondaryAuth = getAuth(secondaryApp);
        
        const userCredential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
        const newUid = userCredential.user.uid;
        await signOut(secondaryAuth);

        const userDocRef = doc(firestore, 'users', newUid);
        setDocumentNonBlocking(userDocRef, {
          uid: newUid,
          name,
          email,
          phone,
          role: selectedRole.toUpperCase(),
          department: selectedDept,
          status: 'active',
          photoURL: photoPreview,
          permissions: permissions,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        }, { merge: true });

        toast({ 
          title: isRtl ? "تم الإنشاء" : "Created", 
          description: isRtl ? "تم إنشاء حساب الموظف بنجاح" : "Staff account created successfully" 
        });
      }
      
      setIsOpen(false);
      resetForm();
    } catch (err: any) {
      console.error("Operation Error:", err);
      toast({ 
        variant: "destructive", 
        title: isRtl ? "خطأ في العملية" : "Operation Error", 
        description: err.message 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setPhotoPreview(null);
    setSelectedDept('');
    setSelectedRole('');
    setPermissions({});
    setActiveTab('basic');
  };

  // Helper to find dept label correctly with language support
  const getDeptLabel = (id: string) => {
    // 1. Search in dynamic departments
    const d = departments?.find(d => d.id === id);
    if (d) return isRtl ? d.nameAr : d.nameEn;
    
    // 2. Fallback to translated built-in IDs
    const translated = t(id as any);
    if (translated && translated !== id) return translated;
    
    return id;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-5xl h-[90vh] flex flex-col p-0 border-none shadow-2xl rounded-2xl bg-card overflow-hidden transition-colors">
        {/* Header - Fixed */}
        <div className="bg-premium-gradient p-6 text-white relative shrink-0">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <DialogHeader className="relative z-10">
             <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center border border-white/20 shadow-xl">
                  {userToEdit ? <Edit className="w-8 h-8 text-white" /> : <UserCheck className="w-8 h-8 text-white" />}
                </div>
                <div className={cn(isRtl ? "text-right" : "text-left")}>
                  <DialogTitle className="text-2xl font-black">
                    {userToEdit ? (isRtl ? 'تعديل بيانات الموظف' : 'Edit Employee') : t('add_user')}
                  </DialogTitle>
                  <DialogDescription className="text-white/70 font-medium">
                    {userToEdit ? (isRtl ? 'تحديث معلومات وصلاحيات الموظف الحالي في النظام' : 'Update info and permissions of existing staff') : t('add_user_desc')}
                  </DialogDescription>
                </div>
             </div>
          </DialogHeader>
        </div>
        
        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-1 overflow-hidden" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="px-8 border-b bg-muted/20 shrink-0 transition-colors">
             <TabsList className="bg-transparent border-none h-14 p-0 gap-8 justify-start">
                <TabsTrigger value="basic" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-xs font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                  <User className="w-4 h-4" /> {t('personal_info_security')}
                </TabsTrigger>
                <TabsTrigger value="employment" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-xs font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                  <Building2 className="w-4 h-4" /> {t('employment_assignment')}
                </TabsTrigger>
                <TabsTrigger value="permissions" className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-xs font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all">
                  <ShieldCheck className="w-4 h-4" /> {t('permission_matrix')}
                </TabsTrigger>
             </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0 bg-background dark:bg-card custom-scrollbar transition-colors">
             <div className="p-8 pb-16">
               <TabsContent value="basic" className="m-0 animate-in fade-in slide-in-from-bottom-2 duration-300 outline-none">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                     <div className="md:col-span-3 flex flex-col items-center gap-4">
                        <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                           <Avatar className="w-36 h-36 rounded-2xl border-4 border-card shadow-lg hover:brightness-90 transition-all overflow-hidden bg-muted">
                             <AvatarImage src={photoPreview || undefined} className="object-cover" />
                             <AvatarFallback className="bg-muted text-muted-foreground"><User className="w-16 h-12 opacity-30" /></AvatarFallback>
                           </Avatar>
                           <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 rounded-2xl">
                              <Camera className="w-10 h-10 text-white" />
                           </div>
                           <input 
                             type="file" 
                             ref={fileInputRef} 
                             className="hidden" 
                             accept="image/*" 
                             onChange={handleImageChange} 
                           />
                        </div>
                        <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{t('profile_photo')}</span>
                     </div>
                     <div className="md:col-span-9 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2">
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('full_name')}</Label>
                              <Input 
                                value={name}
                                onChange={e => setName(e.target.value)}
                                placeholder={t('full_name')} 
                                className="h-12 rounded-xl font-bold bg-background border-primary/10 shadow-sm focus:ring-4 focus:ring-primary/5 transition-all" 
                              />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('email')}</Label>
                              <Input 
                                value={email}
                                disabled={!!userToEdit}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="example@bindowal.com" 
                                className="h-12 rounded-xl font-bold ltr text-left bg-background border-primary/10 shadow-sm focus:ring-4 focus:ring-primary/5 transition-all disabled:opacity-50" 
                              />
                           </div>
                           <div className="space-y-2">
                              <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('phone')}</Label>
                              <Input 
                                value={phone}
                                onChange={e => setPhone(e.target.value)}
                                placeholder="7XXXXXXXX" 
                                className="h-12 rounded-xl font-bold ltr text-left bg-background border-primary/10 shadow-sm focus:ring-4 focus:ring-primary/5 transition-all" 
                              />
                           </div>
                           {!userToEdit && (
                             <div className="space-y-2">
                                <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">{t('password')}</Label>
                                <Input 
                                  type="password" 
                                  value={password}
                                  onChange={e => setPassword(e.target.value)}
                                  placeholder="••••••••" 
                                  className="h-12 rounded-xl font-bold bg-background border-primary/10 shadow-sm focus:ring-4 focus:ring-primary/5 transition-all" 
                                />
                             </div>
                           )}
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
                             <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-xl bg-background border-primary/10 shadow-sm hover:bg-muted/30">
                               {selectedDept ? getDeptLabel(selectedDept) : t('select_dept')}
                               <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                             </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[340px] p-0 shadow-2xl rounded-xl border-border bg-card" align="start">
                             <div className="p-2 border-b bg-muted/10">
                               <div className="relative">
                                 <Search className={cn("absolute top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground", isRtl ? "right-2" : "left-2")} />
                                 <Input className={cn("h-8 text-[11px] font-bold border-none bg-muted/20", isRtl ? "pr-7" : "pl-7")} placeholder={t('search_placeholder')} value={deptSearch} onChange={e => setDeptSearch(e.target.value)} />
                               </div>
                             </div>
                             <div className="max-h-60 overflow-y-auto py-1 custom-scrollbar">
                               {/* Standard departments */}
                               {['customer_service', 'call_center'].filter(d => t(d as any).toLowerCase().includes(deptSearch.toLowerCase())).map(dept => (
                                 <button key={dept} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-[11px] font-bold hover:bg-primary/5 transition-colors", selectedDept === dept ? "bg-primary/5 text-primary" : "text-foreground")} onClick={() => { setSelectedDept(dept); setIsDeptOpen(false); }}>
                                   {t(dept as any)}
                                 </button>
                               ))}
                               {/* Dynamic departments from Firestore */}
                               {departments?.filter(d => (isRtl ? d.nameAr : d.nameEn).toLowerCase().includes(deptSearch.toLowerCase())).map(dept => (
                                 <button key={dept.id} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-[11px] font-bold hover:bg-primary/5 transition-colors", selectedDept === dept.id ? "bg-primary/5 text-primary" : "text-foreground")} onClick={() => { setSelectedDept(dept.id); setIsDeptOpen(false); }}>
                                   {isRtl ? dept.nameAr : dept.nameEn}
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
                             <Button variant="outline" className="w-full h-12 justify-between font-bold text-xs rounded-xl bg-background border-primary/10 shadow-sm hover:bg-muted/30">
                               {selectedRole ? t(selectedRole.toLowerCase() as any) : t('select_role')}
                               <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
                             </Button>
                           </PopoverTrigger>
                           <PopoverContent className="w-[300px] p-0 shadow-2xl rounded-xl border-border bg-card" align="start">
                             <div className="p-2 border-b bg-muted/10">
                               <div className="relative">
                                 <Search className={cn("absolute top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground", isRtl ? "right-2" : "left-2")} />
                                 <Input className={cn("h-8 text-[11px] font-bold border-none bg-muted/20", isRtl ? "pr-7" : "pl-7")} placeholder={t('search_placeholder')} value={roleSearch} onChange={e => setRoleSearch(e.target.value)} />
                               </div>
                             </div>
                             <div className="max-h-60 overflow-y-auto py-1 custom-scrollbar">
                               {rolesList.filter(r => t(r.toLowerCase() as any).toLowerCase().includes(roleSearch.toLowerCase())).map(role => (
                                 <button key={role} className={cn("w-full text-right ltr:text-left px-3 py-2.5 text-[11px] font-bold hover:bg-primary/5 transition-colors", selectedRole === role ? "bg-primary/5 text-primary" : "text-foreground")} onClick={() => { setSelectedRole(role); setIsRoleOpen(false); }}>
                                   {t(role.toLowerCase() as any)}
                                 </button>
                               ))}
                             </div>
                           </PopoverContent>
                        </Popover>
                     </div>
                  </div>
               </TabsContent>

               <TabsContent value="permissions" className="m-0 animate-in fade-in slide-in-from-bottom-2 duration-300 outline-none">
                  <PermissionTable permissions={permissions} setPermissions={setPermissions} />
               </TabsContent>
             </div>
          </div>

          {/* Footer - Fixed */}
          <DialogFooter className="p-6 md:p-8 bg-muted/20 dark:bg-card/80 border-t gap-3 shrink-0 transition-colors">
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
