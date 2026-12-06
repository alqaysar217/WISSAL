'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Send, 
  Loader2,
  AlertTriangle,
  Bot,
  User,
  RotateCcw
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
  const { lang, t } = useCustomer();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. جلب قاعدة المعرفة والأسئلة الشائعة من العميل (Client Side)
  const knowledgeRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'knowledge') : null, [firestore]);
  const { data: knowledge } = useDoc(knowledgeRef);

  const faqsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'faqs'), where('status', '==', 'active')) : null, [firestore]);
  const { data: faqs } = useCollection(faqsQuery);

  // بناء نص السياق الموحد
  const bankContext = useMemo(() => {
    let ctx = "";
    if (knowledge?.sourceText) ctx += `\n[سياسات البنك]:\n${knowledge.sourceText}\n`;
    if (faqs && faqs.length > 0) {
      ctx += `\n[الأسئلة الشائعة]:\n`;
      faqs.forEach(f => ctx += `- س: ${f.question}\n  ج: ${f.answer}\n`);
    }
    return ctx;
  }, [knowledge, faqs]);

  useEffect(() => {
    setMessages([{
      id: 'welcome',
      sender: 'AI',
      text: isRtl 
        ? "مرحباً بك في **وصال الذكي**! أنا مساعدك المصرفي الرسمي لـ بنك بن دول. يسعدني الإجابة على استفساراتك بناءً على سياسات البنك المعتمدة. كيف يمكنني خدمتك اليوم؟" 
        : "Welcome to **Wissal AI**! I am your official banking assistant for Bin Dowal Bank. How can I help you today?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }]);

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
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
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

      // تمرير السياق المجلوب من العميل إلى السيرفر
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
          ? `**معذرة:** واجهت صعوبة تقنية مؤقتة. \n\n التفاصيل: ${e.message || 'فشل الاتصال'}` 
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
      <div className="flex flex-col h-full items-center justify-center p-8 text-center gap-6 bg-background">
        <div className="w-20 h-20 bg-orange-500/10 rounded-full flex items-center justify-center">
           <AlertTriangle className="w-10 h-10 text-orange-500" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-black">{t('ai_disabled_title')}</h1>
          <p className="text-sm text-muted-foreground max-w-xs">{t('ai_disabled_desc')}</p>
        </div>
        <Link href="/customer"><Button className="rounded-xl px-10 h-12">{t('back_home_btn')}</Button></Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden transition-colors" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="bg-hex-pattern" />

      {/* Header */}
      <div className="shrink-0 p-3 border-b bg-card/50 backdrop-blur-md flex items-center justify-between z-20">
         <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-premium-gradient flex items-center justify-center shadow-lg shadow-primary/20">
               <Bot className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
               <span className="text-sm font-black text-primary leading-tight">وصال الذكي</span>
               <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{isRtl ? 'مساعد بنك بن دول' : 'Bin Dowal Assistant'}</span>
            </div>
         </div>
         <Button variant="ghost" size="icon" onClick={() => setMessages(prev => [prev[0]])} className="rounded-xl text-muted-foreground hover:text-destructive">
            <RotateCcw className="w-4.5 h-4.5" />
         </Button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 pb-32 pt-4 relative z-10 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300", msg.sender === 'USER' ? "flex-row-reverse" : "")}>
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm mt-1",
              msg.sender === 'USER' ? "bg-orange-500 text-white" : "bg-primary text-white"
            )}>
              {msg.sender === 'USER' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>
            <div className={cn(
              "p-4 rounded-2xl shadow-sm max-w-[85%] border transition-all",
              msg.sender === 'USER' 
                ? "bg-primary text-white border-transparent rounded-tl-none rtl:rounded-tr-none ltr:rounded-tl-none shadow-primary/10" 
                : msg.isError 
                  ? "bg-red-50 border-red-200 text-red-900 rounded-tr-none rtl:rounded-tl-none ltr:rounded-tr-none"
                  : "bg-card border-border text-foreground rounded-tr-none rtl:rounded-tl-none ltr:rounded-tr-none"
            )}>
              <div className="markdown-body text-[13px] sm:text-[14px]">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
              </div>
              <span className={cn("text-[9px] mt-2 block opacity-40 font-bold", msg.sender === 'USER' ? "text-white/70" : "text-muted-foreground")}>{msg.time}</span>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-3 px-2 animate-pulse">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            </div>
            <div className="bg-card border border-border rounded-2xl rounded-tr-none px-4 py-3 shadow-sm">
              <span className="text-xs text-muted-foreground font-black uppercase tracking-widest">{t('ai_analyzing')}</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Form */}
      <div className="fixed bottom-0 left-0 right-0 p-4 border-t bg-background/95 backdrop-blur-xl z-[70]">
        <div className="max-w-md mx-auto">
          <div className="flex gap-2 p-1.5 bg-card border border-primary/10 rounded-2xl h-14 items-center shadow-xl shadow-primary/5 focus-within:border-primary/40 transition-all">
            <input 
              className="flex-1 bg-transparent px-4 text-sm outline-none font-bold placeholder:text-muted-foreground/30" 
              placeholder={isRtl ? "اكتب سؤالك المصرفي هنا..." : "Ask your banking question..."} 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
              disabled={isLoading} 
            />
            <Button 
              size="icon" 
              className="rounded-xl h-11 w-11 bg-premium-gradient border-none shadow-lg shadow-primary/20 active:scale-90 transition-all shrink-0" 
              onClick={handleSend} 
              disabled={!input.trim() || isLoading}
            >
              <Send className={cn("w-5 h-5", isRtl ? "-rotate-[135deg]" : "rotate-45")} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
