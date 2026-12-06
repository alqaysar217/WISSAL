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
  Bot,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { bankingInquiry } from '@/ai/flows/banking-inquiry';
import { useToast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useCustomer } from '@/context/customer-context';
import { useFirestore, useUser } from '@/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import Link from 'next/link';

type Message = {
  id: string;
  sender: 'AI' | 'USER';
  text: string;
  time: string;
};

const ALL_SUGGESTIONS = [
  "كيف أفتح حساباً بنكياً جديداً؟",
  "ما هي أنواع البطاقات المتوفرة؟",
  "ما هي مواعيد عمل الفروع؟",
  "ما هي خدمة بن دول باي؟"
];

export default function AIChat() {
  const { lang, t, userProfile, isProfileLoading } = useCustomer();
  const { user } = useUser();
  const firestore = useFirestore();
  const isRtl = lang === 'ar';
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'AI',
      text: t('ai_welcome_msg') || "مرحباً بك في وصال الذكي! كيف يمكنني مساعدتك؟",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isAiEnabled, setIsAiEnabled] = useState(true);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // جلب الإعدادات مع Fallback لضمان عدم توقف الشات
  useEffect(() => {
    if (!firestore || !user?.uid) return;
    
    const unsub = onSnapshot(doc(firestore, 'settings', 'system'), (snap) => {
      if (snap.exists()) {
        setIsAiEnabled(snap.data().isAIChatEnabled !== false);
      }
    }, (err) => {
      console.warn("Settings fetch failed, defaulting to enabled", err);
      setIsAiEnabled(true);
    });
    
    return () => unsub();
  }, [firestore, user?.uid]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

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
      const history = messages.filter(m => m.id !== '1').map(m => ({
        role: m.sender === 'AI' ? 'model' : 'user' as 'model' | 'user',
        content: m.text
      }));

      const result = await bankingInquiry({ message: textToSend, history });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'AI',
        text: result.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e: any) {
      const errorMsg: Message = {
        id: (Date.now() + 2).toString(),
        sender: 'AI',
        text: isRtl ? '**معذرة:** واجهت صعوبة تقنية مؤقتة. يرجى المحاولة لاحقاً.' : '**Error:** Connection issues.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAiEnabled) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-8 text-center gap-6">
        <AlertTriangle className="w-12 h-12 text-orange-500" />
        <h1 className="text-xl font-black">{t('ai_disabled_title')}</h1>
        <Link href="/customer"><Button>{t('back_home_btn')}</Button></Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] bg-background relative overflow-hidden transition-colors">
      <div className="bg-hex-pattern" />

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-5 pb-32 pt-2 relative z-10 custom-scrollbar">
        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex flex-col max-w-[92%]", msg.sender === 'USER' ? (isRtl ? "ms-auto items-end" : "me-auto items-start") : (isRtl ? "me-auto items-start" : "ms-auto items-end"))}>
            <div className={cn(
              "p-3 sm:p-4 rounded-xl shadow-sm relative group transition-all", 
              msg.sender === 'USER' ? "bg-premium-gradient text-white" : "bg-card border border-primary/5 text-foreground"
            )}>
              {msg.sender === 'USER' ? (
                <p className="text-[13px] sm:text-[14px] leading-relaxed font-bold">{msg.text}</p>
              ) : (
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
                </div>
              )}
            </div>
            <span className="text-[10px] text-muted-foreground mt-1 px-1">{msg.time}</span>
          </div>
        ))}

        {isLoading && (
          <div className={cn("flex flex-col items-start animate-pulse", isRtl ? "me-auto" : "ms-auto")}>
            <div className="p-3 rounded-xl bg-card border border-primary/5 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-[11px] font-black text-muted-foreground uppercase">{t('ai_analyzing')}</span>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 border-t bg-background/95 backdrop-blur-md z-[70]">
        <div className="flex gap-2 items-center max-w-md mx-auto">
          <div className="flex-1 flex gap-2 p-1.5 bg-card border border-primary/10 rounded-xl h-12 items-center shadow-inner">
            <input 
              className="flex-1 bg-transparent px-3 text-sm outline-none font-bold" 
              placeholder={isRtl ? "اكتب هنا..." : "Type here..."} 
              value={input} 
              onChange={(e) => setInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
              disabled={isLoading} 
            />
            <Button size="icon" className="rounded-lg h-9 w-9 bg-premium-gradient" onClick={() => handleSend()} disabled={!input.trim() || isLoading}>
              <Send className={cn("w-4 h-4", isRtl ? "-rotate-[135deg]" : "rotate-45")} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}