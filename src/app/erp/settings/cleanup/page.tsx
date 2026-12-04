
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

/**
 * تمت إزالة كافة الأكواد الحساسة من هذه الواجهة بناءً على طلب الإدارة.
 * يتم تحويل أي محاولة دخول بالخطأ إلى الصفحة الرئيسية للوحة التحكم.
 */
export default function ClearedCleanupPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/erp');
    }, 1500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 opacity-40">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
      <p className="text-sm font-black uppercase tracking-widest">
        تم إلغاء تفعيل هذه الواجهة لدواعي أمنية
      </p>
    </div>
  );
}
