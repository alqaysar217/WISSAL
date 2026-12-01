'use client';

import { useState, useMemo } from 'react';
import { 
  Eraser, 
  Search, 
  Trash2, 
  AlertTriangle, 
  ShieldAlert,
  Terminal,
  Loader2,
  Copy,
  Check,
  Info,
  Key,
  Database,
  Lock,
  ExternalLink
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  // جلب المستخدمين من Firestore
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
      u.id?.includes(search)
    );
  }, [users, search]);

  const handleDelete = (userId: string, userName: string) => {
    if (!window.confirm(isRtl ? `حذف مستند ${userName} من Firestore؟` : `Delete Firestore doc for ${userName}?`)) return;
    const docRef = doc(firestore, 'users', userId);
    deleteDocumentNonBlocking(docRef);
    toast({ title: isRtl ? "تم الحذف" : "Deleted" });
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
            <h1 className="text-2xl font-black text-foreground tracking-tight">{isRtl ? 'أداة تنظيف البيئة' : 'Environment Cleanup Tool'}</h1>
            <p className="text-muted-foreground text-xs font-medium">{isRtl ? 'إدارة وحذف الحسابات العالقة في النظام' : 'Manage and delete orphan accounts'}</p>
          </div>
        </div>
      </div>

      {/* Auth Cleanup Section - The most important for the user */}
      <Card className="border-none shadow-xl bg-[#0a192f] text-white rounded-2xl overflow-hidden border-l-4 border-l-orange-500">
        <CardHeader className="pb-2 border-b border-white/5">
          <CardTitle className="text-sm font-black uppercase text-orange-400 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" /> {isRtl ? 'تنظيف قائمة الـ Authentication (250+ حساب)' : 'Clean Authentication List (250+ Users)'}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-white/10 rounded-xl text-orange-500 shrink-0">
               <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="font-bold text-sm">{isRtl ? 'لماذا لا تظهر الحسابات هنا؟' : 'Why aren\'t accounts showing here?'}</h3>
              <p className="text-[11px] text-white/60 leading-relaxed font-medium">
                {isRtl 
                  ? 'أمنياً، لا يسمح فايربيس لأي تطبيق ويب بجلب "كل المستخدمين" من الـ Auth لحماية خصوصيتهم. حذفهم يدوياً من الكونسول واحد تلو الآخر متعب جداً. الحل الأسرع هو استخدام الأمر البرمجي أدناه الذي يمسح الـ 250 حساباً في ثانية واحدة.' 
                  : 'For security, Firebase does not allow any web app to "List all users" from Auth. Deleting 250+ users manually is tedious. Use the command below to wipe them all in seconds.'}
              </p>
            </div>
          </div>

          <div className="bg-black/40 p-4 rounded-xl border border-white/10 space-y-3">
             <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase text-orange-400 flex items-center gap-2">
                  <Terminal className="w-3 h-3" /> {isRtl ? 'أمر المسح الشامل (Firebase CLI)' : 'Wipe Command'}
                </span>
                <Button variant="ghost" size="sm" className="h-7 text-white/50 hover:text-white" onClick={copyCommand}>
                  {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                </Button>
             </div>
             <code className="block text-[12px] font-mono text-white/90 bg-black/20 p-2 rounded border border-white/5 break-all">
                firebase auth:import --clear
             </code>
             <p className="text-[9px] text-white/40 italic">
               {isRtl ? '* يتطلب هذا الأمر تثبيت Firebase CLI على جهازك.' : '* Requires Firebase CLI installed on your machine.'}
             </p>
          </div>

          <div className="pt-2 flex justify-end">
             <a href="https://console.firebase.google.com/project/_/authentication/users" target="_blank" rel="noreferrer">
                <Button variant="outline" className="h-9 px-4 text-[10px] font-black border-white/10 bg-white/5 text-white hover:bg-white/10 gap-2">
                   {isRtl ? 'فتح صفحة الحسابات في الكونسول' : 'Open Auth Console'} <ExternalLink className="w-3.5 h-3.5" />
                </Button>
             </a>
          </div>
        </CardContent>
      </Card>

      {/* Firestore Cleanup Section */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase flex items-center gap-2 text-foreground px-1">
          <Database className="w-4 h-4 text-primary" /> {isRtl ? 'سجلات قاعدة البيانات (Firestore)' : 'Database Records'}
        </h2>
        <Card className="border-none shadow-sm overflow-hidden bg-card rounded-xl border border-border/50">
          <div className="p-3 border-b bg-muted/20 flex items-center gap-3">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-none bg-transparent shadow-none focus-visible:ring-0 text-xs font-bold h-8"
              placeholder={isRtl ? 'ابحث في السجلات المحلية...' : 'Search local records...'}
            />
          </div>
          <Table>
            <TableHeader className="bg-muted/10">
              <TableRow className="h-12 border-b-border/30">
                <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>{isRtl ? 'المستخدم' : 'User'}</TableHead>
                <TableHead className={cn("text-[10px] font-black uppercase", isRtl ? "text-right" : "text-left")}>UID</TableHead>
                <TableHead className="text-center text-[10px] font-black uppercase">{t('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length > 0 ? filteredUsers.map((u) => (
                <TableRow key={u.id} className="hover:bg-muted/5 h-14 border-b-border/20">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold">{u.name || 'N/A'}</span>
                      <span className="text-[10px] text-muted-foreground">{u.phone || u.email || 'No contact'}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[10px] font-mono text-muted-foreground">{u.id}</TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(u.id, u.name)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={3} className="h-32 text-center text-muted-foreground italic text-xs">
                    {isRtl ? 'لا توجد سجلات في Firestore حالياً' : 'No Firestore records found'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
