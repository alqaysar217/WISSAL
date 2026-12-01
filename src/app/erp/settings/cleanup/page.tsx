'use client';

import { useState, useMemo } from 'react';
import { 
  Eraser, 
  Search, 
  Trash2, 
  AlertTriangle, 
  User, 
  ShieldAlert,
  Terminal,
  Loader2,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Copy,
  Check
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { useFirestore, useCollection, useMemoFirebase, deleteDocumentNonBlocking } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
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

export default function SystemCleanup() {
  const { t, lang } = useERP();
  const firestore = useFirestore();
  const { toast } = useToast();
  const isRtl = lang === 'ar';

  const [search, setSearch] = useState('');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fetch all users from Firestore
  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'users');
  }, [firestore]);

  const { data: users, isLoading } = useCollection(usersQuery);

  const filteredUsers = useMemo(() => {
    if (!users) return [];
    return users.filter(u => 
      u.name?.toLowerCase().includes(search.toLowerCase()) || 
      u.phone?.includes(search) ||
      u.uid?.includes(search)
    );
  }, [users, search]);

  const handleDelete = (userId: string, userName: string) => {
    if (!window.confirm(isRtl ? `هل أنت متأكد من حذف مستند ${userName} من قاعدة البيانات؟` : `Delete Firestore document for ${userName}?`)) return;
    
    const docRef = doc(firestore, 'users', userId);
    deleteDocumentNonBlocking(docRef);
    
    toast({
      title: isRtl ? "تم الحذف من Firestore" : "Deleted from Firestore",
      description: isRtl ? "تمت إزالة المستند. تذكر حذفه يدوياً من Authentication." : "Document removed. Remember to delete from Authentication.",
    });
  };

  const handleBulkDelete = async () => {
    const count = filteredUsers.length;
    if (count === 0) return;
    
    if (!window.confirm(isRtl ? `سيتم حذف ${count} مستند من Firestore. هل أنت متأكد؟` : `Delete ${count} documents from Firestore?`)) return;

    setIsBulkDeleting(true);
    
    for (const user of filteredUsers) {
      const docRef = doc(firestore, 'users', user.id);
      deleteDocumentNonBlocking(docRef);
    }

    setTimeout(() => {
      setIsBulkDeleting(false);
      toast({
        title: isRtl ? "اكتمل الحذف الجماعي" : "Bulk Delete Complete",
        description: isRtl ? `تم حذف ${count} مستند بنجاح.` : `Deleted ${count} documents.`,
      });
    }, 2000);
  };

  const copyCommand = () => {
    const cmd = "firebase auth:import --clear";
    navigator.clipboard.writeText(cmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4 opacity-50">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <p className="text-xs font-bold uppercase tracking-widest">{t('loading')}</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center text-destructive border border-destructive/10 shadow-sm">
            <Eraser className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{isRtl ? 'تنظيف النظام' : 'System Cleanup'}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'أداة لمسح الحسابات التجريبية وبدء بيئة عمل نظيفة' : 'Tool to clear test accounts and start a fresh environment'}</p>
          </div>
        </div>
        <Button 
          variant="destructive" 
          onClick={handleBulkDelete}
          disabled={isBulkDeleting || filteredUsers.length === 0}
          className="h-11 px-8 font-black gap-2 shadow-lg shadow-destructive/20 transition-all rounded-md"
        >
          {isBulkDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Trash2 className="w-4 h-4" /> {isRtl ? 'حذف كافة السجلات المفلترة' : 'Delete All Filtered'}</>}
        </Button>
      </div>

      {/* Warning Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900 border-l-4 border-l-orange-500 rounded-xl overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-orange-700 dark:text-orange-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> {isRtl ? 'تنبيه تقني هام' : 'Technical Warning'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-[11px] text-orange-900/70 dark:text-orange-300/70 leading-relaxed font-medium">
              {isRtl 
                ? 'الحذف من هنا يمسح البيانات من Firestore فقط. لحذف الحسابات نهائياً من قائمة الدخول (Authentication)، يجب استخدام كونسول فايربيس أو الأمر البرمجي.'
                : 'Deleting here only removes data from Firestore. To remove accounts from Authentication, use Firebase Console or CLI.'}
            </p>
            <div className="bg-white/50 dark:bg-black/20 p-3 rounded-lg border border-orange-200/50 flex items-center justify-between">
               <code className="text-[10px] font-mono text-orange-900 dark:text-orange-100">firebase auth:import --clear</code>
               <Button variant="ghost" size="icon" className="h-7 w-7 text-orange-700" onClick={copyCommand}>
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
               </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 border-l-4 border-l-blue-500 rounded-xl overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-black uppercase text-blue-700 dark:text-blue-400 flex items-center gap-2">
              <Terminal className="w-4 h-4" /> {isRtl ? 'تعليمات التنظيف' : 'Cleanup Instructions'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-[10px] text-blue-900/70 dark:text-blue-300/70 font-medium">
              1. {isRtl ? 'استخدم البحث لتحديد الحسابات المراد حذفها.' : 'Use search to identify accounts.'}
            </p>
            <p className="text-[10px] text-blue-900/70 dark:text-blue-300/70 font-medium">
              2. {isRtl ? 'اضغط حذف جماعي لمسح سجلات الـ Firestore.' : 'Click Bulk Delete to clear Firestore.'}
            </p>
            <p className="text-[10px] text-blue-900/70 dark:text-blue-300/70 font-medium">
              3. {isRtl ? 'توجه للـ Console لمسح قائمة الـ Auth لبدء بيئة نظيفة.' : 'Go to Console to clear Auth list.'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative group">
        <Search className={cn("absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground", isRtl ? "right-3" : "left-3")} />
        <Input 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={cn("h-12 bg-card border-border font-bold text-xs pl-10 pr-10", isRtl ? "text-right" : "text-left")}
          placeholder={isRtl ? 'ابحث بالاسم أو رقم الهاتف أو الـ UID...' : 'Search by name, phone or UID...'}
        />
      </div>

      {/* Table */}
      <Card className="border-none shadow-xl overflow-hidden bg-card rounded-2xl border border-border/50">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="h-14">
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{isRtl ? 'المستخدم' : 'User'}</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>UID</TableHead>
              <TableHead className={cn("text-[10px] font-black uppercase tracking-widest", isRtl ? "text-right" : "text-left")}>{t('role')}</TableHead>
              <TableHead className={cn("text-center font-black uppercase tracking-widest text-[10px]")}>{t('actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? filteredUsers.map((u) => (
              <TableRow key={u.id} className="hover:bg-muted/10 transition-colors h-16 border-b-border/20">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/5 flex items-center justify-center text-primary font-black text-xs">{u.name?.charAt(0) || 'U'}</div>
                    <div className="flex flex-col">
                       <span className="text-xs font-black">{u.name || 'Unknown'}</span>
                       <span className="text-[9px] text-muted-foreground font-bold">{u.phone || 'No Phone'}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-[10px] font-mono text-muted-foreground">{u.id}</TableCell>
                <TableCell>
                   <Badge variant="outline" className="text-[9px] font-black border-none bg-primary/5 text-primary uppercase">
                      {u.role || 'No Role'}
                   </Badge>
                </TableCell>
                <TableCell className="text-center">
                   <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 rounded-lg text-destructive hover:bg-destructive/5"
                    onClick={() => handleDelete(u.id, u.name || 'Unknown')}
                   >
                     <Trash2 className="w-4 h-4" />
                   </Button>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                 <TableCell colSpan={4} className="h-48 text-center text-muted-foreground opacity-40 font-bold italic">
                    {isRtl ? 'لا يوجد مستخدمين حالياً' : 'No users found'}
                 </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}