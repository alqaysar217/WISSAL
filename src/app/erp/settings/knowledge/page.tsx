'use client';

import { 
  Database, 
  Plus, 
  Search, 
  FileText, 
  MessageSquare, 
  CheckCircle2,
  Trash2,
  Eye,
  RefreshCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';

const mockKnowledge = [
  { id: '1', title: 'سياسة فتح الحسابات الجارية', category: 'العمليات', updated: '2023-11-28', status: 'published' },
  { id: '2', title: 'إجراءات استعادة كلمة المرور للتطبيق', category: 'الخدمات الرقمية', updated: '2023-11-25', status: 'published' },
  { id: '3', title: 'شروط التمويل الشخصي للموظفين', category: 'التمويل', updated: '2023-11-20', status: 'draft' },
];

export default function KnowledgeBase() {
  const { t } = useERP();

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-black text-foreground">{t('knowledge_base')}</h1>
          <p className="text-muted-foreground text-xs">تغذية مساعد وصال الذكي بالبيانات والمعلومات المعتمدة</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="font-bold gap-2 text-xs">
            <RefreshCcw className="w-3.5 h-3.5" /> إعادة تدريب المساعد
          </Button>
          <Button className="bg-premium-gradient border-none font-bold gap-2">
            <Plus className="w-4 h-4" /> إضافة مقال جديد
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-primary/5 border-primary/10">
          <CardContent className="p-4 flex flex-col items-center text-center gap-2">
            <Database className="w-8 h-8 text-primary" />
            <span className="text-lg font-black">124</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase">مقال معرفي معتمد</span>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/10">
          <CardContent className="p-4 flex flex-col items-center text-center gap-2">
            <MessageSquare className="w-8 h-8 text-green-600" />
            <span className="text-lg font-black">84%</span>
            <span className="text-[10px] font-bold text-muted-foreground uppercase">نسبة دقة إجابات المساعد</span>
          </CardContent>
        </Card>
        <Card className="bg-orange-500/5 border-orange-500/10">
          <CardContent className="p-4 flex flex-col items-center text-center gap-2">
            <FileText className="w-8 h-8 text-orange-600" />
            <span className="text-lg font-black">12</span>
            <span className="text-[10px) font-bold text-muted-foreground uppercase">مقال بانتظار المراجعة</span>
          </CardContent>
        </Card>
      </div>

      <div className="relative group">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input className="pr-10 h-11 bg-card border-border/50" placeholder="البحث في مقالات المعرفة..." />
      </div>

      <div className="space-y-3">
        {mockKnowledge.map((item) => (
          <Card key={item.id} className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden bg-card">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-muted rounded-md group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[13px] font-black">{item.title}</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground font-bold">{item.category}</span>
                    <span className="w-1 h-1 bg-muted-foreground/30 rounded-full" />
                    <span className="text-[10px] text-muted-foreground font-medium">آخر تحديث: {item.updated}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={item.status === 'published' ? 'default' : 'outline'} className={cn(
                  "text-[9px] font-black",
                  item.status === 'published' ? "bg-green-500 hover:bg-green-600" : "text-muted-foreground"
                )}>
                  {item.status === 'published' ? 'منشور' : 'مسودة'}
                </Badge>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-primary">
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}