'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Send, 
  Loader2,
  AlertTriangle,
  Bot,
  User,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCustomer } from '@/context/customer-context';
import { useFirestore, useUser, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, query, where, onSnapshot } from 'firebase/firestore';
import Link from 'next/link';

type Message = {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  time: string;
  isError?: boolean;
};

export default function AIChat() {
  const { lang, t, userProfile } = useCustomer();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. جلب قاعدة المعرفة والأسئلة الشائعة من العميل (لضمان الاستقرار الفني)
  const knowledgeRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'knowledge') : null, [firestore]);
  const { data: knowledge } = useDoc(knowledgeRef);

  const faqsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'faqs'), where('status', '==', 'active')) : null, [firestore]);
  const { data: faqs } = useCollection(faqsQuery);

  // بناء نص السياق الموحد الذي سيتم تمريره للمحرك
  const bankContext = useMemo(() => {
    let ctx = "";
    if (knowledge?.sourceText) ctx += `\n[سياسات وتعليمات البنك]:\n${knowledge.sourceText}\n`;
    if (faqs && faqs.length > 0) {
      ctx += `\n[الأسئلة الشائعة وإجاباتها النموذجية]:\n`;
      faqs.forEach(f => ctx += `- س: ${f.question}\n  ج: ${f.answer}\n`);
    }
    return ctx;
  }, [knowledge, faqs]);

  useEffect(() => {
    // رسالة الترحيب الأولى
    setMessages([{
      id: 'welcome',
      sender: 'AI',
      text: isRtl 
        ? "مرحباً بك في **وصال الذكي**! أنا مساعدك المصرفي الرسمي لـ بنك بن دول. يسعدني الإجابة على استفساراتك بناءً على سياسات البنك المعتمدة. كيف يمكنني خدمتك اليوم؟" 
        : "Welcome to **Wissal AI**! I am your official banking assistant for Bin Dowal Bank. How can I help you today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);

    // مراقبة حالة تفعيل الذكاء الاصطناعي من الإعدادات
    if (!firestore) return;
    const unsub = onSnapshot(doc(firestore, 'settings', 'system'), (snap) => {
      if (snap.exists()) {
        setIsAiEnabled(snap.data().isAIChatEnabled !== false);
      }
    }, () => setIsAiEnabled(true));
    
    return () => unsub();
  }, [firestore, isRtl]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'USER',
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    const textToSend = input;
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.filter(m => m.id !== 'welcome' && !m.isError).map(m => ({
        role: (m.sender === 'AI' ? 'model' : 'user') as any,
        content: m.text
      }));

      // استدعاء المحرك مع تمرير سياق المعرفة المجلوب من المتصفح
      const result = await bankingInquiry({ 
        message: textToSend, 
        history, 
        bankContext 
      });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'AI',
        text: result.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: result.isError
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e: any) {
      setMessages(prev => [...prev, {
        id: 'err',
        sender: 'AI',
        text: isRtl 
          ? `**معذرة:** واجهت صعوبة تقنية مؤقتة. \n\n التفاصيل: ${e.message || 'فشل الاتصال بمزود الخدمة'}` 
          : `**Error:** Technical difficulty. \n\n Details: ${e.message}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAiEnabled) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-8 text-center gap-6 bg-background relative overflow-hidden">
        <div className="bg-hex-pattern" />
        <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center relative z-10">
           <AlertTriangle className="w-10 h-10 text-orange-500" />
        </div>
        <div className="space-y-2 relative z-10">
          <h1 className="text-xl font-black">{t('ai_disabled_title')}</h1>
          <p className="text-sm text-muted-foreground max-w-xs">{t('ai_disabled_desc')}</p>
        </div>
        <Link href="/customer" className="relative z-10"><Button className="rounded-xl px-10 h-12 bg-premium-gradient border-none text-white font-bold">{t('back_home_btn')}</Button></Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden transition-colors" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-hex-pattern" />

      {/* Premium Header */}
      <div className="shrink-0 p-4 border-b bg-card/60 backdrop-blur-md flex items-center justify-between z-20 shadow-sm">
         <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-premium-gradient flex items-center justify-center shadow-lg shadow-primary/20 border border-white/10">
               <Bot className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
               <div className="flex items-center gap-1.5">
                  <span className="text-[15px] font-black text-primary leading-tight">وصال الذكي</span>
                  <div className="p-1 bg-primary/5 rounded-md"><Sparkles className="w-3 h-3 text-primary animate-pulse" /></div>
               </div>
               <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mt-0.5">
                  {isRtl ? 'مساعد بنك بن دول' : 'Bin Dowal Assistant'}
               </span>
            </div>
         </div>
         <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setMessages(prev => [prev[0]])} 
            className="rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all active:scale-90"
         >
            <RotateCcw className="w-5 h-5" />
         </Button>
      </div>

      {/* Chat Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-8 pb-32 pt-6 relative z-10 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex items-start gap-3 animate-in fade-in slide-in-from-bottom-3 duration-500", msg.sender === 'USER' ? "flex-row-reverse" : "")}>
            <div className={cn(
              "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md mt-1 border",
              msg.sender === 'USER' 
                ? "bg-orange-500 text-white border-orange-400" 
                : "bg-primary text-white border-primary/20"
            )}>
              {msg.sender === 'USER' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div className={cn(
              "p-4 rounded-2xl shadow-sm max-w-[85%] border transition-all relative overflow-hidden",
              msg.sender === 'USER' 
                ? "bg-premium-gradient text-white border-transparent rounded-tl-none rtl:rounded-tr-none ltr:rounded-tl-none shadow-primary/15" 
                : msg.isError 
                  ? "bg-red-50 border-red-200 text-red-900 rounded-tr-none rtl:rounded-tl-none ltr:rounded-tr-none"
                  : "bg-card border-border text-foreground rounded-tr-none rtl:rounded-tl-none ltr:rounded-tr-none shadow-xl"
            )}>
              <div className="markdown-body text-[14px] sm:text-[15px] leading-relaxed font-medium">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
              </div>
              <div className={cn(
                "flex items-center gap-1 mt-3 opacity-40 font-bold text-[9px] uppercase tracking-tighter",
                msg.sender === 'USER' ? "text-white/80" : "text-muted-foreground"
              )}>
                 <span>{msg.time}</span>
                 <span>•</span>
                 <span>{msg.sender === 'USER' ? (isRtl ? 'أنت' : 'You') : (isRtl ? 'وصال' : 'Wissal')}</span>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 px-1 animate-in fade-in">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/5">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
            <div className="bg-card border border-border/50 rounded-2xl rounded-tr-none px-5 py-3 shadow-md">
              <div className="flex gap-1">
                 <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
                 <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                 <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
              </div>
            </div>
          </div>
        )}
        <div ref={scrollRef} className="h-10" />
      </div>

      {/* Modern Bottom Input Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 pb-safe bg-background/90 backdrop-blur-2xl border-t border-border z-[70] transition-all">
        <div className="max-w-md mx-auto relative">
          <div className="flex gap-2 p-1.5 bg-card border border-primary/10 rounded-2xl h-14 items-center shadow-2xl shadow-primary/5 focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/5 transition-all">
            <input 
              className={cn(
                "flex-1 bg-transparent px-4 text-[15px] outline-none font-bold placeholder:text-muted-foreground/30",
                isRtl ? "text-right" : "text-left"
              )} 
              placeholder={isRtl ? "اكتب سؤالك المصرفي هنا..." : "Ask your banking question..."} 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
              disabled={isLoading} 
            />
            <Button 
              size="icon" 
              className="rounded-xl h-11 w-11 bg-premium-gradient border-none shadow-lg shadow-primary/20 active:scale-90 transition-all shrink-0 text-white" 
              onClick={handleSend} 
              disabled={!input.trim() || isLoading}
            >
              <Send className={cn("w-5 h-5", isRtl ? "-rotate-[135deg]" : "rotate-45")} />
            </Button>
          </div>
          <p className="text-[9px] text-center text-muted-foreground/40 mt-2 uppercase tracking-widest font-black">
             {isRtl ? 'مشغل بواسطة نموذج جيما الرسمي' : 'Powered by official Gemma model'}
          </p>
        </div>
      </div>
    </div>
  );
}
