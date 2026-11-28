'use client';

import { useUser } from '@/firebase';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, History, MessageCircle, Bot, ChevronLeft, Bell } from 'lucide-react';
import Link from 'next/link';

export default function CustomerHome() {
  const { user } = useUser();

  return (
    <div className="flex flex-col gap-6 p-4 pt-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-foreground">أهلاً بك،</h1>
          <p className="text-muted-foreground">كيف يمكننا مساعدتك اليوم؟</p>
        </div>
        <Button variant="outline" size="icon" className="rounded-full relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full" />
        </Button>
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-1 gap-4">
        <Link href="/customer/complaints/new">
          <Card className="bg-premium-gradient border-none text-white overflow-hidden relative group active:scale-[0.98] transition-transform">
            <CardContent className="p-6">
              <div className="flex justify-between items-center relative z-10">
                <div className="flex flex-col gap-1">
                  <h2 className="text-xl font-bold">تقديم شكوى</h2>
                  <p className="text-white/80 text-sm">أخبرنا بمشكلتك وسنعمل على حلها</p>
                </div>
                <div className="bg-white/20 p-3 rounded-xl">
                  <PlusCircle className="w-8 h-8" />
                </div>
              </div>
              {/* Decorative Circle */}
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors" />
            </CardContent>
          </Card>
        </Link>

        <div className="grid grid-cols-2 gap-4">
          <Link href="/customer/ai">
            <Card className="bg-soft-gradient hover:border-primary/50 transition-colors active:scale-[0.96]">
              <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                <div className="p-3 bg-primary/10 rounded-full">
                  <Bot className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold">وصال الذكي</h3>
                <p className="text-[10px] text-muted-foreground">استفسارات سريعة وآلية</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/customer/complaints">
            <Card className="bg-soft-gradient hover:border-primary/50 transition-colors active:scale-[0.96]">
              <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                <div className="p-3 bg-primary/10 rounded-full">
                  <History className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold">متابعة الطلبات</h3>
                <p className="text-[10px] text-muted-foreground">عرض سجل شكاواك</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      {/* Quick Summary */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold">آخر الشكاوى</h3>
          <Link href="/customer/complaints" className="text-primary text-xs flex items-center gap-1 font-medium">
            عرض الكل
            <ChevronLeft className="w-3 h-3" />
          </Link>
        </div>
        
        {/* Empty State / List Placeholder */}
        <Card className="border-dashed">
          <CardContent className="p-8 flex flex-col items-center text-center gap-3">
            <div className="p-3 bg-muted rounded-full">
              <MessageCircle className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-medium">لا توجد شكاوى نشطة</p>
              <p className="text-xs text-muted-foreground">عند تقديمك لشكوى، ستظهر تفاصيلها هنا</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Banner */}
      <Card className="bg-primary/5 border-primary/10">
        <CardContent className="p-4 flex items-center gap-3">
           <ShieldAlert className="w-5 h-5 text-primary shrink-0" />
           <p className="text-[11px] leading-relaxed">
             نحن في بنك بن دول نلتزم بحماية بياناتك. وصال لا يطلب أبداً الرموز السرية أو أرقام البطاقات الكاملة.
           </p>
        </CardContent>
      </Card>
    </div>
  );
}

function ShieldAlert({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m12 8 0 4"/><path d="M12 16h.01"/></svg>
  )
}
