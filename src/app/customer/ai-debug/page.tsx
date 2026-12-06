'use client';

import { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  RotateCcw, 
  ChevronLeft, 
  ShieldCheck, 
  AlertTriangle, 
  Landmark,
  Key,
  CheckCircle2,
  Loader2,
  Database,
  FileText
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { bankingInquiry, ChatHistoryItem } from '@/ai/flows/banking-inquiry';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Link from 'next/link';

type Message = {
  role: 'user' | 'model';
  content: string;
  time: string;
  isError?: boolean;
};

export default function AIDiagnosticPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (textOverride?: string) => {
    const text = textOverride || input;
    if (!text.trim() || isLoading) return;

    const userMsg: Message = {
      role: 'user',
      content: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ 
        role: m.role as any, 
        content: m.content 
      }));

      const result = await bankingInquiry({ 
        message: text, 
        history,
        apiKey: apiKey || undefined 
      });

      const isErr = result.response.includes('[خطأ') || result.response.includes('[صعوبة');
      
      const aiMsg: Message = {
        role: 'model',
        content: result.response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: isErr
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (e: any) {
      setMessages(prev => [...prev, {
        role: 'model',
        content: `**فشل كلي في الاتصال:** ${e.message}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#f3f6f5] overflow-hidden" dir="rtl">
      {/* Header */}
      <header className="bg-gradient-to-l from-[#062c22] via-[#0b4635] to-[#062c22] text-white shadow-lg border-b-2 border-[#c89d43] z-20 shrink-0">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#c89d43] p-0.5 shadow-md">
              <div className="w-full h-full bg-[#062c22] rounded-2xl flex items-center justify-center">
                <Landmark className="text-[#c89d43] w-6 h-6" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">مختبر وصال (v2.0)</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#c89d43]/20 text-[#c89d43] border border-[#c89d43]/40">
                  متصل بقاعدة المعرفة
                </span>
              </div>
              <p className="text-xs text-amber-200/90 flex items-center gap-1.5 mt-0.5">
                <ShieldCheck className="w-3 h-3 text-[#c89d43]" />
                <span>نظام حماية من التلاعب + برومت حازم</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <input 
               type="password" 
               placeholder="مفتاح API اختياري..."
               className="h-9 px-3 rounded-lg bg-white/10 border border-white/20 text-xs font-mono ltr text-left focus:bg-white/20 outline-none w-40 hidden sm:block"
               value={apiKey}
               onChange={e => setApiKey(e.target.value)}
             />
             <Button 
                variant="ghost" 
                onClick={() => setMessages([])} 
                className="text-white hover:bg-white/10 rounded-xl gap-2 border border-white/10 h-10"
              >
                <RotateCcw className="w-4 h-4 text-[#c89d43]" />
                <span className="hidden sm:inline">جلسة جديدة</span>
              </Button>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto flex flex-col overflow-hidden px-4 pt-4 pb-2 relative">
        
        {/* Context Status Bar */}
        <div className="flex gap-2 mb-4">
           <div className="flex-1 bg-white border border-slate-200 rounded-xl p-2.5 flex items-center gap-3 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100">
                 <Database className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                 <span className="text-[10px] font-black uppercase text-slate-400 leading-none">Context Status</span>
                 <span className="text-xs font-bold text-slate-600">تم جلب نصوص السياسات والأسئلة الشائعة من Firestore</span>
              </div>
           </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 px-2 custom-scrollbar pb-32">
          {messages.length === 0 && (
            <div className="flex items-start gap-3 animate-in fade-in zoom-in duration-500">
              <div className="w-9 h-9 rounded-xl bg-[#0b4635] text-[#c89d43] flex items-center justify-center shrink-0 shadow-sm border border-[#c89d43]/30 mt-1">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tr-none p-5 shadow-sm max-w-[80%]">
                <p className="text-sm font-bold text-[#0b4635] mb-2">وصال الذكي • بنك بن دول</p>
                <div className="text-[14px] leading-relaxed text-slate-700 space-y-3">
                  <p>أهلاً بك في النسخة المطورة من **مختبر وصال**. 🌟</p>
                  <p>تم ربط هذا المساعد الآن بـ **قاعدة المعرفة الحقيقية** الخاصة ببنك بن دول. جرب سؤاله عن:</p>
                  <ul className="list-disc pr-5 space-y-1 text-xs font-bold text-[#0b4635]">
                    <li>شروط فتح حساب جديد؟</li>
                    <li>أنواع البطاقات المتوفرة؟</li>
                    <li>أوقات عمل الفروع؟</li>
                  </ul>
                  <p className="text-[10px] italic text-red-600 border-t pt-2 font-bold">تنبيه: تم تفعيل "البرومت الحازم"؛ سيقوم المساعد بصد أي محاولات للعبث أو تغيير الهوية.</p>
                </div>
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={cn("flex items-start gap-3", msg.role === 'user' ? "flex-row-reverse" : "")}>
              <div className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm mt-1 border",
                msg.role === 'user' ? "bg-[#c89d43] text-[#062c22] border-none font-bold" : (msg.isError ? "bg-red-600 text-white" : "bg-[#0b4635] text-[#c89d43] border-[#c89d43]/30")
              )}>
                {msg.role === 'user' ? <UserIcon className="w-5 h-5" /> : (msg.isError ? <AlertTriangle className="w-5 h-5" /> : <Bot className="w-5 h-5" />)}
              </div>
              <div className={cn(
                "p-4 rounded-2xl shadow-sm max-w-[85%] border",
                msg.role === 'user' ? "bg-[#0b4635] text-white rounded-tl-none border-transparent shadow-[#0b4635]/20" : (msg.isError ? "bg-red-50 border-red-200 text-red-900 rounded-tr-none" : "bg-white border-slate-200/80 text-slate-700 rounded-tr-none")
              )}>
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className={cn("text-xs font-black uppercase tracking-tight", msg.role === 'user' ? "text-emerald-200" : (msg.isError ? "text-red-700" : "text-[#0b4635]"))}>
                    {msg.role === 'user' ? 'العميل' : 'وصال الذكي'}
                  </span>
                  <span className="text-[10px] opacity-40">{msg.time}</span>
                </div>
                <div className="markdown-body text-[14px] leading-relaxed">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 px-4 animate-pulse">
              <div className="w-8 h-8 rounded-xl bg-[#0b4635] flex items-center justify-center shadow-sm">
                <Loader2 className="w-4 h-4 text-[#c89d43] animate-spin" />
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tr-none px-4 py-3 shadow-sm">
                <span className="text-xs text-slate-600 font-semibold italic">وصال يراجع السياسات البنكية...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input & Footer */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-[#f3f6f5] via-[#f3f6f5] to-transparent z-50">
          <div className="max-w-5xl mx-auto space-y-3">
             <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-2 flex items-center gap-2 focus-within:ring-4 focus-within:ring-[#c89d43]/10 transition-all">
                <input 
                  className="flex-1 bg-transparent px-4 py-2.5 outline-none text-sm font-bold" 
                  placeholder="اطرح سؤالاً بنكياً للفحص..." 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  disabled={isLoading}
                />
                <Button 
                  onClick={() => handleSend()} 
                  disabled={isLoading || !input.trim()}
                  className="bg-[#0b4635] hover:bg-[#12634c] text-white rounded-xl h-12 w-14 shadow-md active:scale-95 transition-all border-none"
                >
                  <Send className="w-5 h-5 rotate-180 text-[#c89d43]" />
                </Button>
             </div>
             <p className="text-[10px] text-center text-slate-400 font-medium">نظام الاختبار المباشر • بنك بن دول الإسلامي</p>
          </div>
        </div>
      </main>
    </div>
  );
}

function UserIcon({ className }: { className?: string }) {
  return <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
}