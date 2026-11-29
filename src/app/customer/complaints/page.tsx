
'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  MessageSquare, 
  Clock, 
  ChevronLeft,
  AlertCircle,
  Plus,
  Hash
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const mockComplaints = [
  {
    id: '1',
    ref: 'WD-2023-8842',
    category: 'الحسابات المصرفية',
    type: 'مشكلة رصيد',
    status: 'قيد المراجعة',
    date: 'منذ ساعتين',
    hasNewMessage: true
  },
  {
    id: '2',
    ref: 'WD-2023-7521',
    category: 'تطبيق البنك',
    type: 'تعذر الدخول',
    status: 'تم الحل',
    date: 'منذ ٣ أيام',
    hasNewMessage: false
  }
];

const statusColorMap: Record<string, string> = {
  'قيد المراجعة': 'bg-blue-500/10 text-blue-600 border-blue-100',
  'تم الحل': 'bg-green-500/10 text-green-600 border-green-100',
  'جديد': 'bg-purple-500/10 text-purple-600 border-purple-100'
};

export default function ComplaintsList() {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="p-4 flex flex-col gap-5 animate-in fade-in duration-500 pb-20">
      {/* Header - Compact and Professional */}
      <div className="flex justify-between items-center px-1 pt-1">
        <div className="flex flex-col gap-0.5">
          <h1 className="text-xl font-bold tracking-tight">شكاواي وطلباتي</h1>
          <p className="text-muted-foreground text-[11px]">تتبع حالة طلباتك وتفاعل مع البنك</p>
        </div>
        <Link href="/customer/complaints/new">
          <button className="flex items-center gap-1.5 px-4 py-2 bg-premium-gradient text-white rounded-xl shadow-lg shadow-primary/20 active:scale-95 transition-all">
            <Plus className="w-4 h-4" />
            <span className="text-[11px] font-bold">بلاغ جديد</span>
          </button>
        </Link>
      </div>

      {/* Search & Filter - Modern Minimalist */}
      <div className="flex gap-2">
        <div className="relative flex-1 group">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <input 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pr-10 pl-4 bg-white border border-primary/10 rounded-xl text-sm focus:border-primary focus:ring-4 focus:ring-primary/5 transition-all outline-none shadow-sm shadow-black/[0.02]"
            placeholder="بحث برقم البلاغ..."
          />
        </div>
        <button className="h-12 w-12 flex items-center justify-center bg-white border border-primary/10 rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95 shadow-sm shadow-black/[0.02]">
          <Filter className="w-5 h-5" />
        </button>
      </div>

      {/* Complaints List */}
      <div className="flex flex-col gap-3.5">
        {mockComplaints.map((comp) => (
          <Link href={`/customer/complaints/${comp.id}`} key={comp.id}>
            <Card className={cn(
              "border-none shadow-sm hover:shadow-md transition-all active:scale-[0.98] relative overflow-hidden group rounded-xl",
              comp.hasNewMessage ? "ring-1 ring-primary/10" : ""
            )}>
              <CardContent className="p-4 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5">
                       <div className="p-1 bg-primary/5 rounded-lg">
                         <Hash className="w-3 h-3 text-primary" />
                       </div>
                       <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none">
                         {comp.ref}
                       </span>
                    </div>
                    <h3 className="font-bold text-[14px] text-foreground group-hover:text-primary transition-colors leading-tight">
                      {comp.type}
                    </h3>
                  </div>
                  <Badge variant="outline" className={cn("px-2.5 py-1 rounded-xl text-[9px] font-bold border-none", statusColorMap[comp.status])}>
                    {comp.status}
                  </Badge>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-dashed border-primary/10">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium">
                      <Clock className="w-3 h-3" />
                      {comp.date}
                    </div>
                    <span className="w-1 h-1 bg-muted rounded-full" />
                    <span className="text-[10px] text-muted-foreground font-medium">
                      {comp.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {comp.hasNewMessage && (
                      <div className="flex items-center gap-1 text-[10px] text-primary font-bold animate-pulse">
                        <MessageSquare className="w-3.5 h-3.5 fill-primary/10" />
                        رد جديد
                      </div>
                    )}
                    <ChevronLeft className="w-4 h-4 text-muted-foreground/30 group-hover:translate-x-[-2px] transition-transform" />
                  </div>
                </div>
              </CardContent>
              {/* Unread Accent Bar */}
              {comp.hasNewMessage && (
                <div className="absolute top-0 right-0 w-1 h-full bg-premium-gradient shadow-lg" />
              )}
            </Card>
          </Link>
        ))}

        {mockComplaints.length === 0 && (
          <div className="py-24 flex flex-col items-center text-center gap-4 animate-in zoom-in-95 duration-700">
             <div className="w-24 h-24 bg-primary/5 rounded-xl flex items-center justify-center shadow-inner">
               <AlertCircle className="w-10 h-10 text-primary/10" />
             </div>
             <div className="space-y-1">
               <p className="text-[15px] font-bold text-foreground">لا توجد بلاغات مسجلة</p>
               <p className="text-[11px] text-muted-foreground px-12 leading-relaxed">
                 عند قيامك بتقديم شكوى أو استفسار، ستتمكن من متابعة حالتها والتواصل معنا هنا.
               </p>
             </div>
          </div>
        )}
      </div>

      {/* Trust Badge */}
      <div className="mt-4 px-6 py-4 bg-secondary/30 rounded-xl border border-dashed border-primary/10 text-center">
        <p className="text-[9px] text-muted-foreground leading-relaxed italic">
          نحن نلتزم بالسرية التامة في معالجة طلباتكم. يتم تشفير كافة المحادثات والمرفقات لضمان أمان بياناتكم المصرفية.
        </p>
      </div>
    </div>
  );
}
