'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { 
  MessageSquare, 
  ShieldCheck, 
  EyeOff, 
  Send, 
  Paperclip, 
  Loader2, 
  X,
  Bot,
  User as UserIcon 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { format } from 'date-fns';
import { compressImage } from '@/lib/image-utils';
import { useToast } from '@/hooks/use-toast';

interface ChatAreaProps {
  complaint: any;
  messages: any[];
  canSeeCustomerChat: boolean;
  onSendMessage: (text: string, channel: 'CUSTOMER' | 'INTERNAL', attachments: string[]) => Promise<void>;
  isSending: boolean;
  t: any;
  isRtl: boolean;
  currentUserUid: string;
  isLocked: boolean;
}

export function ComplaintChatArea({ 
  complaint, 
  messages, 
  canSeeCustomerChat, 
  onSendMessage, 
  isSending, 
  t, 
  isRtl, 
  currentUserUid,
  isLocked
}: ChatAreaProps) {
  // للقسم الفني: التبويب الافتراضي هو المداولات الداخلية دائماً
  const [activeChannel, setActiveChannel] = useState<'CUSTOMER' | 'INTERNAL'>(canSeeCustomerChat ? 'CUSTOMER' : 'INTERNAL');
  const [msgInput, setMsgInput] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChannel]);

  const filteredMessages = messages.filter(m => {
    if (activeChannel === 'CUSTOMER') {
      return m.channel === 'CUSTOMER' && canSeeCustomerChat;
    }
    return m.channel === 'INTERNAL';
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (attachments.length + files.length > 4) {
      toast({ variant: "destructive", title: isRtl ? "الحد الأقصى 4 صور" : "Max 4 images" });
      return;
    }
    setIsProcessingFiles(true);
    for (const file of files) {
      try {
        const b64 = await compressImage(file);
        setAttachments(prev => [...prev, b64]);
      } catch (err) {
        console.error("Image processing error", err);
      }
    }
    setIsProcessingFiles(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (idx: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSend = async () => {
    if (!msgInput.trim() && attachments.length === 0) return;
    await onSendMessage(msgInput, activeChannel, attachments);
    setMsgInput('');
    setAttachments([]);
  };

  return (
    <div className="lg:col-span-9 flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden h-full shadow-sm relative">
      <Tabs value={activeChannel} onValueChange={(v: any) => setActiveChannel(v)} className="flex flex-col h-full">
        <div className="px-4 border-b bg-muted/10 flex items-center justify-between h-12 shrink-0">
          <div className="flex items-center gap-2">
             <Badge variant="outline" className={cn(
               "text-[9px] font-black uppercase border-none",
               activeChannel === 'CUSTOMER' ? "bg-primary/10 text-primary" : "bg-orange-500/10 text-orange-600"
             )}>
               {activeChannel === 'CUSTOMER' ? (isRtl ? 'قناة التواصل مع العميل' : 'Customer Facing') : (isRtl ? 'غرفة المداولات الفنية' : 'Technical Deliberations')}
             </Badge>
          </div>
          <TabsList className="bg-transparent border-none p-0 gap-6 h-full">
            <TabsTrigger 
              value="CUSTOMER" 
              className="data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary text-[11px] font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all"
            >
              <MessageSquare className="w-4 h-4" /> {isRtl ? 'مراسلات العميل' : 'Customer Chat'}
            </TabsTrigger>
            
            <TabsTrigger 
              value="INTERNAL" 
              className="data-[state=active]:bg-transparent data-[state=active]:text-orange-600 data-[state=active]:border-b-2 data-[state=active]:border-orange-600 text-[11px] font-black rounded-none h-full px-0 gap-2 border-b-2 border-transparent transition-all"
            >
              <ShieldCheck className="w-4 h-4" /> {isRtl ? 'القسم الفني' : 'Tech-Room'}
            </TabsTrigger>
          </TabsList>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-muted/5 custom-scrollbar relative">
          {/* وصف البلاغ دائماً ظاهر كمرجع أساسي */}
          <div className="p-4 rounded-xl border-l-4 border-l-primary bg-primary/5 shadow-sm space-y-2 mb-6">
            <span className="text-[10px] font-black uppercase text-primary/60">{isRtl ? 'وصف البلاغ الأصلي' : 'Original Description'}</span>
            <p className="text-sm font-bold leading-relaxed text-foreground">{complaint?.description}</p>
          </div>

          {activeChannel === 'CUSTOMER' && !canSeeCustomerChat && (
            <div className="flex flex-col items-center justify-center h-64 gap-6 text-center animate-in fade-in duration-500">
              <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center shadow-inner">
                <EyeOff className="w-10 h-10 text-muted-foreground/30" />
              </div>
              <div className="space-y-2 max-w-sm">
                <p className="text-sm font-black text-foreground">{isRtl ? 'قناة العميل مغلقة' : 'Customer Chat Locked'}</p>
                <p className="text-[11px] text-muted-foreground font-medium leading-relaxed px-10">
                  {isRtl 
                    ? 'هذه القناة مخصصة حصراً لمركز خدمة العملاء لضمان استقلالية القسم الفني والسرية المصرفية. يرجى استخدام "غرفة المداولات" للتواصل مع الموظف المختص.' 
                    : 'This channel is reserved for CS only to ensure tech dept independence. Please use "Tech-Room" to communicate with the assigned staff.'}
                </p>
              </div>
            </div>
          )}

          {(activeChannel === 'INTERNAL' || canSeeCustomerChat) && filteredMessages.map((msg: any) => {
            const isMe = msg.actorId === currentUserUid;
            const isAI = msg.actorType === 'AI';
            const isCustomer = msg.actorType === 'CUSTOMER';
            
            const displayLabel = isMe 
              ? (isRtl ? 'أنت' : 'You') 
              : isCustomer 
                ? (complaint?.customerName || (isRtl ? 'العميل' : 'Customer'))
                : msg.actorName;
            
            return (
              <div key={msg.id} className={cn(
                "flex flex-col gap-1.5 max-w-[85%]", 
                isRtl 
                  ? (isMe ? "me-auto items-end" : "ms-auto items-start")
                  : (isMe ? "ms-auto items-end" : "me-auto items-start")
              )}>
                <div className={cn(
                  "p-4 rounded-2xl text-[13px] leading-relaxed shadow-md border relative transition-all", 
                  isMe 
                    ? "bg-primary text-white border-primary rounded-tr-none shadow-primary/10" 
                    : "bg-card border-border rounded-tl-none",
                  msg.channel === 'INTERNAL' && !isMe && "border-orange-500/30 bg-orange-50/50 dark:bg-orange-950/10"
                )}>
                  <div className={cn("flex items-center gap-2 mb-2 pb-1.5 border-b", isMe ? "border-white/10" : "border-border/50")}>
                    {isAI ? <Bot className="w-3.5 h-3.5 text-primary" /> : <UserIcon className={cn("w-3.5 h-3.5", isMe ? "text-white/60" : "text-muted-foreground")} />}
                    <span className={cn("text-[9px] font-black uppercase tracking-widest", isMe ? "text-white/80" : "opacity-60")}>
                      {displayLabel}
                    </span>
                  </div>

                  <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown></div>
                  
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-current/10">
                      {msg.attachments.map((b64: string, idx: number) => (
                        <img key={idx} src={b64} alt="attachment" className="rounded-xl w-full aspect-square object-cover shadow-sm border border-current/5" />
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-[9px] text-muted-foreground font-black uppercase px-2 opacity-50">
                  {msg.createdAt ? format(msg.createdAt.toDate(), 'hh:mm a') : '...'}
                </span>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* حقل الكتابة: القسم الفني لا يمكنه الكتابة في قناة العميل */}
        {(!isLocked && (activeChannel === 'INTERNAL' || canSeeCustomerChat)) ? (
          <div className="p-3 border-t bg-card shrink-0">
            <div className="flex flex-col gap-3">
              {attachments.length > 0 && (
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {attachments.map((b64, idx) => (
                    <div key={idx} className="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border border-primary/20 shadow-sm">
                      <img src={b64} className="w-full h-full object-cover" alt="preview" />
                      <button onClick={() => removeAttachment(idx)} className="absolute top-0.5 right-0.5 p-1 bg-destructive text-white rounded-full shadow-md"><X className="w-2.5 h-2.5" /></button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 items-center">
                <Button 
                  size="icon" 
                  className={cn("w-12 h-12 rounded-xl shadow-lg border-none transition-all active:scale-90", activeChannel === 'INTERNAL' ? "bg-orange-600 shadow-orange-500/20" : "bg-premium-gradient shadow-primary/20")} 
                  onClick={handleSend} 
                  disabled={isSending || (!msgInput.trim() && attachments.length === 0)}
                >
                  {isSending ? <Loader2 className="w-5 h-5 animate-spin text-white" /> : <Send className={cn("w-5.5 h-5.5 text-white transition-transform", isRtl ? "-rotate-[135deg]" : "rotate-45")} />}
                </Button>

                <div className="flex-1 flex gap-2 p-1.5 border rounded-xl items-center shadow-inner h-12 bg-muted/10 focus-within:bg-background focus-within:border-primary/30 transition-all">
                  <input 
                    className={cn("flex-1 bg-transparent border-none outline-none text-sm font-bold px-3 placeholder:text-muted-foreground/40", isRtl ? "text-right" : "text-left")}
                    placeholder={activeChannel === 'INTERNAL' ? (isRtl ? 'اكتب ملاحظة فنية لخدمة العملاء...' : 'Type note for CS...') : (isRtl ? 'اكتب رداً رسمياً للعميل...' : 'Type customer reply...')} 
                    value={msgInput} 
                    onChange={e => setMsgInput(e.target.value)} 
                    onKeyDown={e => e.key === 'Enter' && handleSend()} 
                    disabled={isSending}
                  />
                </div>

                <Button 
                  variant="outline" 
                  size="icon" 
                  className="h-12 w-12 rounded-xl border-primary/10 bg-muted/10 text-primary hover:bg-primary/5 transition-all" 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isSending || isProcessingFiles}
                >
                  {isProcessingFiles ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5.5 h-5.5" />}
                </Button>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" multiple onChange={handleFileChange} />
              </div>
            </div>
          </div>
        ) : !isLocked && (
          <div className="p-6 text-center border-t bg-muted/20 opacity-60">
             <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{isRtl ? 'لا تملك صلاحية الكتابة في هذه القناة' : 'No write access to this channel'}</p>
          </div>
        )}
      </Tabs>
    </div>
  );
}

function Badge({ children, variant, className }: any) {
  return <div className={cn("px-2 py-0.5 rounded-full border text-[10px] font-bold", className)}>{children}</div>;
}
