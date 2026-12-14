
'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Send, 
  ChevronUp,
  ChevronDown,
  Loader2,
  Copy,
  Check,
  Bot,
  AlertTriangle,
  Plus
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCustomer } from '@/context/customer-context';
import { useFirestore, useDoc, useCollection, useMemoFirebase } from '@/firebase';
import { doc, collection, onSnapshot } from 'firebase/firestore';
import Link from 'next/link';

type Message = {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  time: string;
};

const FALLBACK_SUGGESTIONS = [
  "كيف أفتح حساباً بنكياً جديداً؟",
  "ما هي أنواع البطاقات المتوفرة؟",
  "ما هي مواعيد عمل الفروع؟",
  "كيف أحصل على تمويل شخصي؟",
  "ما هي خدمة بن دول باي؟",
  "كيف أتواصل مع خدمة العملاء؟"
];

const FALLBACK_SUGGESTIONS_EN = [
  "How can I open a new bank account?",
  "What types of cards are available?",
  "What are the branch working hours?",
  "How can I get a personal loan?",
  "What is Bin Dowal Pay service?",
  "How do I contact customer service?"
];

export default function AIChat() {
  const { lang, t, userProfile } = useCustomer();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  const { toast } = useToast();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'AI',
      text: t('ai_welcome_msg'),
      time: '' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(6);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  const [isCheckingSettings, setIsCheckingSettings] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // جلب قاعدة المعرفة والأسئلة الشائعة من Firestore
  const knowledgeRef = useMemoFirebase(() => firestore ? doc(firestore, 'settings', 'knowledge') : null, [firestore]);
  const { data: knowledge } = useDoc(knowledgeRef);

  const faqsRef = useMemoFirebase(() => firestore ? collection(firestore, 'faqs') : null, [firestore]);
  const { data: faqs, isLoading: isFaqsLoading } = useCollection(faqsRef);

  // تحديث الاقتراحات لتكون من قاعدة بيانات الأسئلة الشائعة الحقيقية
  const dynamicSuggestions = useMemo(() => {
    if (faqs && faqs.length > 0) {
      // إحضار كافة الأسئلة التي ليست "ملغية" (inactive) لضمان ظهور الـ 12 سؤالاً
      const activeFaqs = faqs.filter(f => f.status !== 'inactive' && f.question);
      if (activeFaqs.length > 0) {
        return activeFaqs.map(f => f.question);
      }
    }
    return isRtl ? FALLBACK_SUGGESTIONS : FALLBACK_SUGGESTIONS_EN;
  }, [faqs, isRtl]);

  const bankContext = useMemo(() => {
    let ctx = "";
    if (knowledge?.sourceText) {
      ctx += `[سياسات وقواعد البنك المحدثة]:\n${knowledge.sourceText}\n\n`;
    }
    if (faqs && faqs.length > 0) {
      ctx += `[الأسئلة الشائعة وإجاباتها النموذجية]:\n`;
      faqs.forEach(f => {
        // نمرر كافة الأسئلة المتاحة للمحرك ليكون مطلعاً عليها
        if (f.status !== 'inactive' && f.question && f.answer) {
          ctx += `- سؤال: ${f.question}\n- إجابة: ${f.answer}\n`;
        }
      });
    }
    return ctx;
  }, [knowledge, faqs]);

  useEffect(() => {
    if (!firestore || !userProfile) return;
    const unsub = onSnapshot(doc(firestore, 'settings', 'system'), (snap) => {
      if (snap.exists()) {
        setIsAiEnabled(snap.data().isAIChatEnabled !== false);
      }
      setIsCheckingSettings(false);
    }, () => setIsCheckingSettings(false));
    return () => unsub();
  }, [firestore, userProfile]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (customInput?: string) => {
    const textToSend = customInput || input;
    if (!textToSend.trim() || isLoading || !isAiEnabled) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'USER',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customInput) setInput('');
    setIsLoading(true);

    try {
      const history = messages.slice(1).map(m => ({
        role: (m.sender === 'AI' ? 'model' : 'user') as 'model' | 'user',
        content: m.text
      }));

      const { response } = await bankingInquiry({ 
        message: textToSend, 
        mode: 'INQUIRY',
        history,
        bankContext 
      });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'AI',
        text: response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e: any) {
      toast({ variant: "destructive", title: "AI Connection Error" });
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingSettings) return <div className="flex items-center justify-center h-[calc(100vh-64px)] opacity-40"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  if (!isAiEnabled) {
    return (
      <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden transition-colors">
        <div className="bg-hex-pattern" />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-6 relative z-10 animate-in fade-in duration-700">
          <div className="w-24 h-24 bg-orange-500/10 rounded-full flex items-center justify-center shadow-xl border border-orange-500/20">
             <AlertTriangle className="w-12 h-12 text-orange-500" />
          </div>
          <div className="space-y-3 max-w-sm">
             <h1 className="text-2xl font-black text-foreground tracking-tight leading-tight">{t('ai_disabled_title')}</h1>
             <p className="text-sm text-muted-foreground leading-relaxed font-medium opacity-80">{t('ai_disabled_desc')}</p>
          </div>
          <Link href="/customer" className="block w-full max-w-xs">
             <Button className="w-full h-14 bg-premium-gradient border-none rounded-xl font-bold shadow-lg shadow-primary/20 text-white">
               {t('back_home_btn')}
             </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden select-text transition-colors">
      <div className="bg-hex-pattern" />

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-5 pb-32 pt-2 relative z-10 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex flex-col max-w-[92%]", msg.sender === 'USER' ? (isRtl ? "ms-auto items-end" : "me-auto items-start") : (isRtl ? "me-auto items-start" : "ms-auto items-end"))}>
            <div className={cn(
              "p-3 sm:p-4 rounded-xl shadow-sm relative group transition-all", 
              msg.sender === 'USER' ? "bg-premium-gradient text-white rounded-tr-none rtl:rounded-tr-none ltr:rounded-tl-none" : "bg-card border border-primary/5 text-foreground rounded-tl-none rtl:rounded-tl-none ltr:rounded-tr-none shadow-md"
            )}>
              {msg.sender === 'USER' ? (
                <p className="text-[13px] sm:text-[14px] leading-relaxed font-bold whitespace-pre-wrap">{msg.text}</p>
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                </div>
              )}
              
              {msg.sender === 'AI' && (
                <button 
                  onClick={() => { if (typeof navigator !== 'undefined') navigator.clipboard.writeText(msg.text); setCopiedId(msg.id); setTimeout(() => setCopiedId(null), 2000); }}
                  className={cn("absolute -bottom-2 p-1.5 bg-card border shadow-md rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary active:scale-90 z-20", isRtl ? "-left-2" : "-right-2")}
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
            {msg.time && <span className="text-[10px] text-muted-foreground mt-1 px-1 font-black uppercase tracking-tighter opacity-70">{msg.time}</span>}
          </div>
        ))}

        {isLoading && (
          <div className={cn("flex flex-col max-w-[85%] items-start animate-pulse", isRtl ? "me-auto" : "ms-auto")}>
            <div className="p-3 rounded-xl bg-card border border-primary/5 flex items-center gap-2 shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">{t('ai_analyzing')}</span>
            </div>
          </div>
        )}

        {messages.length === 1 && !isLoading && (
          <div className="grid grid-cols-1 gap-2 mt-8 animate-in slide-in-from-bottom-4 duration-500 pb-4">
            <p className={cn("text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 mb-1 flex items-center gap-2 opacity-60", isRtl ? "text-right" : "text-left")}>
               <Bot className="w-3.5 h-3.5 text-primary" /> {t('quick_suggestions')}
            </p>
            {isFaqsLoading ? (
              <div className="flex justify-center p-8 opacity-20"><Loader2 className="w-6 h-6 animate-spin" /></div>
            ) : dynamicSuggestions.slice(0, visibleCount).map((s, idx) => (
              <button key={`${s}-${idx}`} onClick={() => handleSend(s)} className={cn("flex items-center justify-between p-4 bg-card/60 hover:bg-primary/5 rounded-xl text-[12px] font-black transition-all border border-primary/10 shadow-sm active:scale-[0.98] group", isRtl ? "text-right" : "text-left")}>
                <span className="flex-1">{s}</span>
                <Plus className="w-4 h-4 text-primary opacity-30 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
            {visibleCount < dynamicSuggestions.length && (
              <button 
                onClick={() => setVisibleCount(prev => prev + 6)}
                className="flex items-center justify-center p-3.5 text-[11px] font-black text-primary hover:bg-primary/5 rounded-xl border border-dashed border-primary/20 mt-2 transition-all active:scale-[0.98] gap-2 uppercase tracking-widest"
              >
                {t('show_more_suggestions')} <ChevronDown className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className={cn(
        "fixed left-1/2 -translate-x-1/2 w-full max-w-md border-t bg-background/95 backdrop-blur-md z-[70] transition-all duration-500 pb-safe shadow-2xl px-4", 
        isNavVisible ? "bottom-16" : "bottom-0"
      )}>
        <div className="py-4 flex flex-col gap-3 relative">
          <div className="flex gap-3 items-center">
            <div className="shrink-0">
              <Button 
                variant="outline" 
                size="icon" 
                className="rounded-xl h-12 w-12 border-primary/10 text-primary bg-card shadow-sm hover:bg-primary/5 transition-all" 
                onClick={() => window.dispatchEvent(new CustomEvent('toggle-wissal-nav'))}
              >
                {isNavVisible ? <ChevronDown className="w-6 h-6" /> : <ChevronUp className="w-6 h-6" />}
              </Button>
            </div>

            <div className="flex-1 min-w-0 flex gap-2 p-1.5 bg-card border border-primary/10 rounded-xl h-12 items-center shadow-inner focus-within:border-primary/30 transition-all">
              <input 
                className={cn("flex-1 bg-transparent px-3 text-sm outline-none h-full font-bold placeholder:text-muted-foreground/40", isRtl ? "text-right" : "text-left")} 
                placeholder={isRtl ? "اكتب استفسارك هنا..." : "Type your query here..."} 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
                disabled={isLoading} 
              />
            </div>

            <Button 
              size="icon" 
              className="rounded-xl h-12 w-12 shrink-0 bg-premium-gradient shadow-xl shadow-primary/20 transition-all active:scale-90" 
              onClick={() => handleSend()} 
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className={cn("w-5.5 h-5.5 text-white", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
