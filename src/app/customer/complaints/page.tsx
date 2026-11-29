
'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  MessageSquare, 
  Clock, 
  ChevronLeft,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';

const mockComplaints = [
  {
    id: '1',
    ref: 'WD-2023-8842',
    category: 'الحسابات المصرفية',
    type: 'مشكلة رصيد',
    status: 'قيد المراجعة',
    date: '2023-11-28',
    hasNewMessage: true
  },
  {
    id: '2',
    ref: 'WD-2023-7521',
    category: 'تطبيق البنك',
    type: 'تعذر الدخول',
    status: 'تم الحل',
    date: '2023-11-20',
    hasNewMessage: false
  }
];

const statusColorMap: Record<string, string> = {
  'قيد المراجعة': 'bg-blue-500/10 text-blue-600 border-blue-200',
  'تم الحل': 'bg-green-500/10 text-green-600 border-green-200',
  'جديد': 'bg-purple-500/10 text-purple-600 border-purple-200'
};

export default function ComplaintsList() {
  return (
    <div className="p-4 flex flex-col gap-6">
      <div className="flex flex-col gap-1 mt-4">
        <h1 className="text-xl font-bold">شكاواي وطلباتي</h1>
        <p className="text-muted-foreground text-sm">تتبع حالة طلباتك الحالية وتفاعل مع البنك</p>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            className="w-full h-10 pr-10 pl-4 bg-muted/50 border border-transparent rounded-xl text-sm focus:border-primary transition-colors outline-none"
            placeholder="بحث برقم الشكوى..."
          />
        </div>
        <button className="p-2.5 bg-muted/50 rounded-xl">
          <Filter className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {mockComplaints.map((comp) => (
          <Link href={`/customer/complaints/${comp.id}`} key={comp.id}>
            <Card className="hover:border-primary transition-all active:scale-[0.99] relative">
              <CardContent className="p-5 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{comp.ref}</span>
                    <h3 className="font-bold text-sm">{comp.type}</h3>
                    <span className="text-[10px] text-muted-foreground">{comp.category}</span>
                  </div>
                  <Badge variant="outline" className={statusColorMap[comp.status]}>
                    {comp.status}
                  </Badge>
                </div>

                <div className="flex items-center justify-between mt-2 pt-3 border-t">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {comp.date}
                    </div>
                    {comp.hasNewMessage && (
                      <div className="flex items-center gap-1 text-[10px] text-primary font-bold">
                        <MessageSquare className="w-3 h-3 fill-primary/10" />
                        رد جديد
                      </div>
                    )}
                  </div>
                  <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                </div>
              </CardContent>
              {comp.hasNewMessage && (
                <span className="absolute top-0 right-0 w-3 h-3 bg-primary rounded-full translate-x-1/3 -translate-y-1/3 border-2 border-background" />
              )}
            </Card>
          </Link>
        ))}

        {mockComplaints.length === 0 && (
          <div className="p-12 flex flex-col items-center text-center gap-4 text-muted-foreground">
             <AlertCircle className="w-12 h-12 opacity-20" />
             <p className="text-sm font-medium">لا توجد شكاوى مسجلة حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
}
