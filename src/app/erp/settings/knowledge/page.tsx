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
  RefreshCcw,
  BookOpen,
  Filter,
  BarChart3,
  Bot,
  Edit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useERP } from '@/context/erp-context';
import { cn } from '@/lib/utils';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const mockKnowledge = [
  { id: '1', title: 'سياسة فتح الحسابات الجارية', category: 'العمليات', updated: '2023-11-28', status: 'published' },
  { id: '2', title: 'إجراءات استعادة كلمة المرور للتطبيق', category: 'الخدمات الرقمية', updated: '2023-11-25', status: 'published' },
  { id: '3', title: 'شروط التمويل الشخصي للموظفين', category: 'التمويل', updated: '2023-11-20', status: 'draft' },
];

export default function KnowledgeBase() {
  const { t } = useERP();

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary border border-primary/10">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-2xl font-black text-foreground tracking-tight">{t('knowledge_base')}</h1>
            <p className="text-muted-foreground text-xs font-medium">تغذية مساعد وصال الذكي بالبيانات والمعلومات المعتمدة لبناء قاعدة ردود ذكية</p>
          </div>
        </div>
        
        <div className="flex gap-2 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none font-bold gap-2 text-xs h-11 border-primary/10 px-5">
            <RefreshCcw className="w-4 h-4" /> إعادة تدريب المساعد
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button className="flex-1 md:flex-none bg-premium-gradient border-none font-bold gap-2 h-11 px-6 shadow-lg shadow-primary/20">
                <Plus className="w-5 h-5" /> إضافة مقال جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl font-black">إضافة مادة معرفية جديدة</DialogTitle>
                <DialogDescription>سيتم استخدام هذه المعلومات للإجابة على استفسارات العملاء آلياً.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase">عنوان المادة / السؤال الشائع</Label>
                  <Input placeholder="مثال: كيف يمكنني تجميد بطاقتي المصرفية؟" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase">التصنيف</Label>
                  <Input placeholder="مثال: البطاقات المصرفية" className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase">المحتوى التفصيلي للمادة (Knowledge Source)</Label>
                  <Textarea placeholder="اشرح هنا بالتفصيل السياسة أو الإجراء المتبع..." className="min-h-[150px] resize-none" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost">{t('cancel')}</Button>
                <Button className="bg-premium-gradient px-8 border-none font-bold h-11 shadow-lg shadow-primary/20">نشر المادة المعرفية</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Insight Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary/5 border-primary/10 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-white rounded-lg shadow-sm"><Database className="w-5 h-5 text-primary" /></div>
            <div className="flex flex-col">
              <span className="text-xl font-black">124</span>
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">مقال منشور</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-500/5 border-green-500/10 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-white rounded-lg shadow-sm"><CheckCircle2 className="w-5 h-5 text-green-600" /></div>
            <div className="flex flex-col">
              <span className="text-xl font-black">84%</span>
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">دقة الردود</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-orange-500/5 border-orange-500/10 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-white rounded-lg shadow-sm"><FileText className="w-5 h-5 text-orange-600" /></div>
            <div className="flex flex-col">
              <span className="text-xl font-black">12</span>
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">تحت المراجعة</span>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-500/5 border-blue-500/10 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 bg-white rounded-lg shadow-sm"><Bot className="w-5 h-5 text-blue-600" /></div>
            <div className="flex flex-col">
              <span className="text-xl font-black">2,410</span>
              <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">إجابة آلية هذا الشهر</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
          <Input className="pr-10 h-12 bg-card border-border/50 shadow-sm rounded-md" placeholder="البحث في مقالات المعرفة..." />
        </div>
        <Button variant="outline" className="h-12 px-6 gap-2 border-border/50 bg-card">
          <Filter className="w-4 h-4" /> {t('filters')}
        </Button>
      </div>

      {/* Knowledge List */}
      <div className="grid grid-cols-1 gap-4">
        {mockKnowledge.map((item) => (
          <Card key={item.id} className="border-none shadow-sm hover:shadow-md transition-all group overflow-hidden bg-card border border-border/20">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row items-center justify-between p-4 gap-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="p-3 bg-muted rounded-xl group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[14px] font-black text-foreground">{item.title}</span>
                    <div className="flex items-center gap-3 mt-1 text-[10px] font-bold text-muted-foreground">
                      <span className="bg-muted px-2 py-0.5 rounded text-primary">{item.category}</span>
                      <span className="flex items-center gap-1"><RefreshCcw className="w-3 h-3" /> تم التحديث: {item.updated}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between w-full md:w-auto gap-4 border-t md:border-0 pt-3 md:pt-0">
                  <Badge variant={item.status === 'published' ? 'default' : 'outline'} className={cn(
                    "text-[10px] font-black px-3 py-1 rounded-md",
                    item.status === 'published' ? "bg-green-600 hover:bg-green-700" : "text-muted-foreground"
                  )}>
                    {item.status === 'published' ? 'منشور' : 'مسودة'}
                  </Badge>
                  
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-primary hover:bg-primary/5">
                      <Eye className="w-4.5 h-4.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-blue-500 hover:bg-blue-50">
                      <Edit className="w-4.5 h-4.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-9 w-9 hover:text-destructive hover:bg-destructive/5">
                      <Trash2 className="w-4.5 h-4.5" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Institutional Banner */}
      <div className="mt-8 p-6 bg-premium-gradient text-white rounded-xl flex items-center justify-between relative overflow-hidden shadow-2xl">
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-sm font-black uppercase tracking-widest">تحديثات المساعد الذكي</p>
            <p className="text-[11px] text-white/70 font-medium max-w-lg">كل مادة معرفية يتم نشرها هنا تصبح متاحة لمساعد وصال فوراً. يرجى التأكد من دقة المعلومات ومراجعتها قانونياً قبل النشر.</p>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-full bg-white/5 skew-x-[30deg] translate-x-32" />
      </div>
    </div>
  );
}