'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Bot, 
  Send, 
  Plus,
  ChevronUp,
  ChevronDown,
  Loader2,
  Copy,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Message = {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  time: string;
};

const ALL_SUGGESTIONS = [
  "كيف أفتح حساباً بنكياً جديداً؟",
  "ما الأوراق المطلوبة لفتح حساب؟",
  "كيف أعرف رصيد حسابي؟",
  "كيف أستخرج كشف حساب؟",
  "كيف أرسل حوالة مالية؟",
  "كيف أستلم حوالة واردة؟",
  "كيف أستخرج بطاقة صراف آلي؟",
  "نسيت كلمة المرور، كيف أستعيدها؟",
  "أين يقع أقرب فرع للبنك؟"
];

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'AI',
      text: 'مرحباً بك! أنا "وصال الذكي"، مساعدك الشخصي في بنك بن دول. كيف يمكنني خدمتك اليوم؟',
      time: '' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    // تحديث وقت الرسالة الأولى عند التحميل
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
  }, [messages]);

  const handleCopy = (text: string, id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedId(id);
      toast({
        title: "تم النسخ بنجاح",
        description: "تم نسخ نص الرد إلى الحافظة.",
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
        text: 'عذراً، واجهت مشكلة في الاتصال بالمحرك. يرجى التحقق من إعدادات المفتاح.',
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
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03]" 
        style={{ 
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
          backgroundSize: '52px 45px'
        }} 
      />

      {/* Messages Scroll Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 pb-32 pt-2 relative z-10">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex flex-col max-w-[92%]", msg.sender === 'USER' ? "mr-auto items-end" : "ml-auto items-start animate-in fade-in slide-in-from-bottom-2")}>
            <div className={cn("p-3 sm:p-4 rounded-xl text-[13px] sm:text-[14px] leading-relaxed shadow-sm relative group select-text cursor-auto", msg.sender === 'USER' ? "bg-premium-gradient text-white" : "bg-white border border-primary/5 text-foreground")}>
              {msg.sender === 'USER' ? (
                msg.text
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                </div>
              )}
              
              {/* Copy Button for AI Messages */}
              {msg.sender === 'AI' && (
                <button 
                  onClick={() => handleCopy(msg.text, msg.id)}
                  className="absolute -bottom-2 -left-2 p-1.5 bg-white border shadow-md rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary active:scale-90 z-20"
                  title="نسخ الرد"
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>
            {msg.time && <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.time}</span>}
          </div>
        ))}

        {isLoading && (
          <div className="flex flex-col max-w-[85%] ml-auto items-start">
            <div className="p-3 rounded-md bg-white border border-primary/5">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            </div>
          </div>
        )}

        {/* Quick Suggestions at start */}
        {messages.length === 1 && !isLoading && (
          <div className="grid grid-cols-1 gap-2 mt-8 animate-in slide-in-from-bottom-4 duration-500 pb-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2">اقتراحات سريعة</p>
            {ALL_SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => handleSend(s)} className="flex items-center justify-between p-3 bg-white/60 hover:bg-primary/5 rounded-md text-xs text-right font-medium transition-all border border-primary/10 shadow-sm">
                {s}
                <Plus className="w-3.5 h-3.5 text-primary" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className={cn("fixed left-0 right-0 p-4 border-t bg-background/95 backdrop-blur-md z-[70] transition-all duration-500", isNavVisible ? "bottom-16" : "bottom-0")}>
        <div className="flex gap-2 items-center max-w-md mx-auto relative">
          <Button variant="outline" size="icon" className="rounded-md h-12 w-12 shrink-0 border-primary/10 text-primary bg-white shadow-sm" onClick={toggleNav}>
            {isNavVisible ? <ChevronDown className="w-6 h-6" /> : <ChevronUp className="w-6 h-6" />}
          </Button>

          <div className="flex-1 flex gap-2 p-1.5 bg-white border border-primary/10 rounded-md h-12 items-center shadow-sm">
            <input className="flex-1 bg-transparent px-2 text-sm outline-none h-full" placeholder="اكتب استفسارك هنا..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} disabled={isLoading} />
            <Button size="icon" className="rounded-md h-9 w-9 shrink-0 bg-premium-gradient" onClick={() => handleSend()} disabled={!input.trim() || isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 -rotate-[135deg]" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
