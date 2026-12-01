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
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';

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
  "كيف أسجل الدخول إلى التطبيق؟",
  "نسيت كلمة المرور، كيف أستعيدها؟",
  "ما أنواع القروض والتمويل التي يقدمها البنك؟",
  "ما شروط الحصول على قرض؟",
  "هل يمكن إرسال حوالة إلى خارج اليمن؟",
  "ما الدول التي يمكن التحويل إليها؟",
  "أين يقع أقرب فرع للبنك؟",
  "ما عناوين جميع فروع البنك؟"
];

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'AI',
      text: 'مرحباً بك! أنا "وصال الذكي"، مساعدك الشخصي في بنك بن دول. كيف يمكنني خدمتك اليوم؟',
      time: '' // Initialize empty to avoid hydration mismatch
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(false);
  const [visibleCount, setVisibleCount] = useState(7);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Set the time for the first message only on client side to prevent hydration error
    setMessages(prev => prev.map(m => 
      m.id === '1' ? { ...m, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } : m
    ));

    const handleToggle = () => {
      setIsNavVisible(prev => !prev);
    };
    window.addEventListener('toggle-wissal-nav', handleToggle);
    return () => window.removeEventListener('toggle-wissal-nav', handleToggle);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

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
      // تحويل الرسائل لتناسب تنسيق الـ AI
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
        id: (Date.now() + 1).toString(),
        sender: 'AI',
        text: 'عذراً، واجهت مشكلة تقنية بسيطة في الاتصال بمحرك جيما. يرجى المحاولة مرة أخرى.',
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
      {/* Hexagonal Tech Background Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.04]" 
          style={{ 
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='45' viewBox='0 0 52 45' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M26 0L51.9615 15V45L26 60L0.0384757 45V15L26 0Z' fill='none' stroke='%230c46b1' stroke-width='1'/%3E%3C/svg%3E")`,
            backgroundSize: '52px 45px'
          }} 
        />
        <div className="absolute top-[-5%] left-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[80px]" />
        <div className="absolute bottom-[10%] right-[-5%] w-[250px] h-[250px] bg-primary/5 rounded-full blur-[80px]" />
      </div>

      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth pb-32 pt-2 relative z-10"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className={cn(
              "flex flex-col max-w-[85%]",
              msg.sender === 'USER' ? "mr-auto items-end" : "ml-auto items-start"
            )}
          >
            <div className={cn(
              "p-3 rounded-md text-[13px] leading-relaxed shadow-sm",
              msg.sender === 'USER' 
                ? "bg-premium-gradient text-white shadow-primary/20" 
                : "bg-white/90 backdrop-blur-sm border border-primary/5 text-foreground"
            )}>
              {msg.text}
            </div>
            {msg.time && (
              <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.time}</span>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex flex-col max-w-[85%] ml-auto items-start animate-pulse">
            <div className="p-3 rounded-md bg-white/50 backdrop-blur-sm border border-primary/5">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
            </div>
          </div>
        )}

        {messages.length === 1 && !isLoading && (
          <div className="grid grid-cols-1 gap-2 mt-8 animate-in slide-in-from-bottom-4 duration-500 pb-4">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2">اقتراحات سريعة</p>
            {ALL_SUGGESTIONS.slice(0, visibleCount).map((s) => (
              <button 
                key={s}
                onClick={() => handleSend(s)}
                className="flex items-center justify-between p-3 bg-white/60 hover:bg-primary/5 backdrop-blur-sm rounded-md text-xs text-right font-medium transition-all border border-primary/10 hover:border-primary/20 shadow-sm active:scale-[0.98]"
              >
                {s}
                <Plus className="w-3 h-3 text-primary" />
              </button>
            ))}
            {visibleCount < ALL_SUGGESTIONS.length && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-[11px] text-primary font-bold h-10 gap-2 mt-1 hover:bg-primary/5 rounded-md"
                onClick={() => setVisibleCount(prev => Math.min(prev + 7, ALL_SUGGESTIONS.length))}
              >
                <Plus className="w-3 h-3" /> عرض المزيد من الأسئلة
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Input Area - Fixed at bottom */}
      <div className={cn(
        "fixed left-0 right-0 p-4 border-t bg-background/95 backdrop-blur-md z-[70] transition-all duration-500 shadow-2xl",
        isNavVisible ? "bottom-16" : "bottom-0"
      )}>
        <div className="flex gap-2 items-center max-w-md mx-auto relative pointer-events-auto">
          {/* Navigation Toggle Button */}
          <Button 
            variant="outline" 
            size="icon" 
            className="rounded-md h-12 w-12 shrink-0 border-primary/10 text-primary hover:bg-primary/5 hover:text-primary active:text-primary bg-white shadow-sm"
            onClick={toggleNav}
          >
            {isNavVisible ? (
              <ChevronDown className="w-6 h-6" />
            ) : (
              <ChevronUp className="w-6 h-6" />
            )}
          </Button>

          {/* Chat Input Field container */}
          <div className="flex-1 flex gap-2 p-1.5 bg-white border border-primary/10 rounded-md focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/5 transition-all h-12 items-center overflow-hidden shadow-sm">
            <input 
              className="flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground/60 h-full"
              placeholder="اكتب استفسارك هنا..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={isLoading}
            />
            <Button 
              size="icon" 
              className="rounded-md h-9 w-9 shrink-0 bg-premium-gradient border-none"
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Send className="w-4 h-4 -rotate-[135deg]" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
