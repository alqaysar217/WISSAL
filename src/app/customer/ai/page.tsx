'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Send, 
  Plus,
  ChevronUp,
  ChevronDown,
  Loader2,
  Copy,
  Check,
  Bot
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCustomer } from '@/context/customer-context';

type Message = {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  time: string;
};

const ALL_SUGGESTIONS = [
  "كيف أفتح حساباً بنكياً جديداً؟",
  "ما هي أنواع البطاقات المتوفرة؟",
  "كيف أحمي حسابي من الاحتيال؟",
  "ما هي مواعيد عمل الفروع؟",
  "كيف أحصل على تمويل شخصي؟",
  "ما هي خدمة بن دول باي؟",
  "كيف أحول مبالغ دولياً؟",
  "ما هي شروط التمويل العقاري؟",
  "كيف أفعل بطاقتي الصراف؟",
  "أريد كشف حساب إلكتروني.",
  "ما هي مميزات الحساب الجاري؟",
  "كيف أتواصل مع خدمة العملاء؟",
  "هل يوجد فرع في المكلا؟",
  "ما هي رسوم التحويل المحلي؟",
  "كيف أحدث بياناتي الشخصية؟",
  "ما هي خدمة الرسائل القصيرة؟",
  "أريد حجز موعد في الفرع.",
  "كيف أطلب دفتر شيكات؟"
];

const ALL_SUGGESTIONS_EN = [
  "How can I open a new bank account?",
  "What types of cards are available?",
  "How do I protect my account from fraud?",
  "What are the branch working hours?",
  "How can I get a personal loan?",
  "What is Bin Dowal Pay service?",
  "How do I transfer money internationally?",
  "What are the real estate finance conditions?",
  "How do I activate my ATM card?",
  "I want an electronic bank statement.",
  "What are the features of a current account?",
  "How do I contact customer service?",
  "Is there a branch in Mukalla?",
  "What are the local transfer fees?",
  "How do I update my personal info?",
  "What is the SMS notification service?",
  "I want to book a branch appointment.",
  "How can I order a checkbook?"
];

export default function AIChat() {
  const { lang, t } = useCustomer();
  const isRtl = lang === 'ar';
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'AI',
      text: t('ai_welcome_msg' as any) || (isRtl ? 'أهلاً بك.. أنا مساعدك البنكي الرسمي في بنك بن دول. كيف أقدر أساعدك في استفساراتك المصرفية اليوم؟' : 'Welcome.. I am your official banking assistant at Bin Dowal Bank. How can I help you today?'),
      time: '' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(6);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const currentSuggestions = isRtl ? ALL_SUGGESTIONS : ALL_SUGGESTIONS_EN;

  useEffect(() => {
    setMessages(prev => prev.map(m => 
      m.id === '1' ? { ...m, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : m
    ));

    const handleToggle = () => setIsNavVisible(prev => !prev);
    window.addEventListener('toggle-wissal-nav', handleToggle);
    return () => window.removeEventListener('toggle-wissal-nav', handleToggle);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleCopy = (text: string, id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast({
        title: isRtl ? "تم نسخ النص" : "Text Copied",
        description: isRtl ? "تم حفظ الرد في الحافظة بنجاح." : "Response saved to clipboard.",
      });
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleSend = async (customInput?: string) => {
    const textToSend = customInput || input;
    if (!textToSend.trim() || isLoading) return;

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
      const history = messages.map(m => ({
        role: m.sender === 'AI' ? 'assistant' : 'user' as 'assistant' | 'user',
        content: m.text
      }));

      const { response } = await bankingInquiry({ message: textToSend, history });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'AI',
        text: response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        sender: 'AI',
        text: isRtl ? '**خطأ:** عذراً، واجهت مشكلة تقنية في الاتصال بالمحرك.' : '**Error:** Technical issue connecting to the engine.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleNav = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('toggle-wissal-nav'));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden select-text transition-colors">
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '52px 45px'
        }} 
      />

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-5 pb-32 pt-2 relative z-10 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex flex-col max-w-[92%]", msg.sender === 'USER' ? "ms-auto items-end" : "me-auto items-start")}>
            <div className={cn(
              "p-3 sm:p-4 rounded-xl shadow-sm relative group transition-all", 
              msg.sender === 'USER' ? "bg-premium-gradient text-white rounded-tr-none rtl:rounded-tr-none ltr:rounded-tl-none" : "bg-card border border-primary/5 text-foreground rounded-tl-none rtl:rounded-tl-none ltr:rounded-tr-none shadow-md dark:shadow-none"
            )}>
              {msg.sender === 'USER' ? (
                <p className="text-[13px] sm:text-[14px] leading-relaxed font-bold">{msg.text}</p>
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                </div>
              )}
              
              {msg.sender === 'AI' && (
                <button 
                  onClick={() => handleCopy(msg.text, msg.id)}
                  className="absolute -bottom-2 -left-2 rtl:-left-2 ltr:-right-2 p-1.5 bg-card border shadow-md rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary active:scale-90 z-20"
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
            {msg.time && <span className="text-[10px] text-muted-foreground mt-1 px-1 font-black uppercase tracking-tighter opacity-70">{msg.time}</span>}
          </div>
        ))}

        {isLoading && (
          <div className="flex flex-col max-w-[85%] me-auto items-start animate-pulse">
            <div className="p-3 rounded-xl bg-card border border-primary/5 flex items-center gap-2 shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">
                {isRtl ? 'وصال يحلل طلبك...' : 'WISSAL IS ANALYZING...'}
              </span>
            </div>
          </div>
        )}

        {messages.length === 1 && !isLoading && (
          <div className="grid grid-cols-1 gap-2 mt-8 animate-in slide-in-from-bottom-4 duration-500 pb-4">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 mb-1 flex items-center gap-2 opacity-60">
               <Bot className="w-3.5 h-3.5 text-primary" /> {isRtl ? 'اقتراحات سريعة' : 'QUICK SUGGESTIONS'}
            </p>
            {currentSuggestions.slice(0, visibleCount).map((s) => (
              <button key={s} onClick={() => handleSend(s)} className="flex items-center justify-between p-4 bg-card/60 hover:bg-primary/5 rounded-xl text-[12px] text-start font-black transition-all border border-primary/10 shadow-sm active:scale-[0.98] group">
                <span className="flex-1">{s}</span>
                <Plus className="w-4 h-4 text-primary opacity-30 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
            {visibleCount < currentSuggestions.length && (
              <button 
                onClick={() => setVisibleCount(prev => prev + 6)}
                className="flex items-center justify-center p-3.5 text-[11px] font-black text-primary hover:bg-primary/5 rounded-xl border border-dashed border-primary/20 mt-2 transition-all active:scale-[0.98] gap-2 uppercase tracking-widest"
              >
                {isRtl ? 'عرض المزيد من الاقتراحات' : 'Show more suggestions'} <ChevronDown className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className={cn("fixed left-0 right-0 p-4 border-t bg-background/95 backdrop-blur-md z-[70] transition-all duration-500", isNavVisible ? "bottom-16" : "bottom-0")}>
        <div className="flex gap-2 items-center max-w-md mx-auto relative">
          <Button variant="outline" size="icon" className="rounded-xl h-12 w-12 shrink-0 border-primary/10 text-primary bg-card shadow-sm" onClick={toggleNav}>
            {isNavVisible ? <ChevronDown className="w-6 h-6" /> : <ChevronUp className="w-6 h-6" />}
          </Button>

          <div className="flex-1 flex gap-2 p-1.5 bg-card border border-primary/10 rounded-xl h-12 items-center shadow-inner">
            <input 
              className="flex-1 bg-transparent px-3 text-sm outline-none h-full font-bold placeholder:text-muted-foreground/40 text-start" 
              placeholder={isRtl ? "اكتب استفسارك هنا..." : "Type your query here..."} 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
              disabled={isLoading} 
            />
            <Button size="icon" className="rounded-lg h-9 w-9 shrink-0 bg-premium-gradient shadow-lg" onClick={() => handleSend()} disabled={!input.trim() || isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className={cn("w-4 h-4", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}