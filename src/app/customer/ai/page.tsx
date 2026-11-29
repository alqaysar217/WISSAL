
'use client';

import { useState, useRef, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Bot, 
  Send, 
  Sparkles, 
  HelpCircle,
  ArrowRight,
  User,
  Plus,
  ChevronUp,
  LayoutGrid
} from 'lucide-react';
import { cn } from '@/lib/utils';

type Message = {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  time: string;
};

const INITIAL_SUGGESTIONS = [
  "كيف أفتح حساب جديد؟",
  "ما هي أوقات دوام الفروع؟",
  "نسيت كلمة مرور التطبيق",
  "أريد الاستفسار عن تمويل"
];

export default function AIChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'AI',
      text: 'مرحباً بك! أنا "وصال الذكي"، مساعدك الشخصي في بنك بن دول. كيف يمكنني خدمتك اليوم؟',
      time: '10:00'
    }
  ]);
  const [input, setInput] = useState('');
  const [isNavVisible, setIsNavVisible] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleToggle = () => setIsNavVisible(prev => !prev);
    window.addEventListener('toggle-wissal-nav', handleToggle);
    return () => window.removeEventListener('toggle-wissal-nav', handleToggle);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'USER',
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate AI Response
    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'AI',
        text: 'شكراً لاستفسارك. جاري البحث في قاعدة المعرفة المعتمدة لدينا للرد عليك بدقة...',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 1000);
  };

  const toggleNav = () => {
    window.dispatchEvent(new CustomEvent('toggle-wissal-nav'));
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden">
      {/* Chat Area */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth pb-32"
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
              "p-4 rounded-md text-sm leading-relaxed",
              msg.sender === 'USER' 
                ? "bg-primary text-white rounded-bl-none shadow-md" 
                : "bg-secondary text-foreground rounded-br-none"
            )}>
              {msg.text}
            </div>
            <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.time}</span>
          </div>
        ))}

        {messages.length === 1 && (
          <div className="grid grid-cols-1 gap-2 mt-8 animate-in slide-in-from-bottom-4 duration-500">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest px-2">اقتراحات سريعة</p>
            {INITIAL_SUGGESTIONS.map((s) => (
              <button 
                key={s}
                onClick={() => setInput(s)}
                className="flex items-center justify-between p-3 bg-primary/5 hover:bg-primary/10 rounded-md text-xs text-right font-medium transition-colors border border-primary/5"
              >
                {s}
                <Plus className="w-3 h-3 text-primary" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input Area - Fixed at bottom with dynamic offset */}
      <div className={cn(
        "fixed left-0 right-0 p-4 border-t bg-background/95 backdrop-blur-md z-50 mobile-container !min-h-0 transition-all duration-500",
        isNavVisible ? "bottom-[64px]" : "bottom-0"
      )}>
        <div className="flex gap-2 items-center">
          {/* Navigation Toggle Button */}
          <Button 
            variant="outline" 
            size="icon" 
            className="rounded-md h-12 w-12 shrink-0 border-primary/10 text-primary hover:bg-primary/5"
            onClick={toggleNav}
          >
            <ChevronUp className={cn("w-6 h-6 transition-transform duration-500", isNavVisible ? "rotate-180" : "rotate-0")} />
          </Button>

          {/* Chat Input Field container */}
          <div className="flex-1 flex gap-2 p-1.5 bg-muted/50 rounded-md border focus-within:border-primary transition-colors h-12">
            <input 
              className="flex-1 bg-transparent px-2 text-sm outline-none"
              placeholder="اكتب استفسارك هنا..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button 
              size="icon" 
              className="rounded-md h-9 w-9 shrink-0 bg-premium-gradient border-none"
              onClick={handleSend}
              disabled={!input.trim()}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
        <p className="text-[9px] text-center text-muted-foreground mt-2 px-6">
          المساعد الذكي يستخدم الذكاء الاصطناعي بناءً على سياسات البنك المعتمدة.
        </p>
      </div>
    </div>
  );
}
