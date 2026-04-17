"use client";

import * as React from "react";
import { Bot, X, Send, User, Sparkles, Loader2, Minus } from "lucide-react";
import { useAppState } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export function PosAiChat() {
  const { currentUser, isReady } = useAppState();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isMinimized, setIsMinimized] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([
    { role: "assistant", content: "Halo! Saya TokoKu AI, asisten pintar Anda. Ingin tahu ringkasan performa toko hari ini atau ada barang yang perlu dicek stoknya?" }
  ]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when messages change
  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(0, scrollRef.current.scrollHeight);
    }
  }, [messages, isOpen, isMinimized]);

  // Don't render on public pages if not logged in
  if (!isReady || !currentUser) return null;

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input.trim() };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Send chat history, filtering out the first local greeting to prevent 'roles must alternate' API errors
      const chatHistory = [...messages, userMessage]
        .filter((m, idx) => !(idx === 0 && m.role === 'assistant'))
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: chatHistory,
          storeId: currentUser.storeId,
          userName: currentUser.name,
          userRole: currentUser.role
        })
      });

      if (!res.ok) throw new Error("Gagal mengambil respon AI");

      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: "assistant", content: "Mohon maaf, sistem AI sedang offline atau mengalami gangguan jaringan. Coba beberapa saat lagi." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
    setIsMinimized(false);
  };

  if (!isOpen) {
    return (
      <Button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-sky-500 hover:bg-sky-600 text-white shadow-xl shadow-sky-500/30 transition-all hover:scale-110 z-50 p-0 flex items-center justify-center group"
      >
        <Sparkles className="w-6 h-6 absolute opacity-0 group-hover:opacity-100 group-hover:animate-ping text-sky-200" />
        <Bot className="w-6 h-6 group-hover:scale-110 transition-transform" />
      </Button>
    );
  }

  return (
    <Card className={cn(
      "fixed right-6 bottom-6 w-[360px] shadow-2xl border-white/20 bg-slate-950/80 backdrop-blur-3xl z-50 overflow-hidden flex flex-col transition-all duration-300",
      isMinimized ? "h-[64px]" : "h-[500px]"
    )}>
      <CardHeader className="p-4 bg-gradient-to-r from-sky-500 to-indigo-600 flex flex-row items-center justify-between space-y-0 rounded-t-xl cursor-pointer select-none" onClick={() => setIsMinimized(!isMinimized)}>
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-1.5 rounded-lg shrink-0">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">TokoKu POS AI</h3>
            <p className="text-[10px] text-sky-100 opacity-80 uppercase tracking-wider font-semibold">Tanya performa harian</p>
          </div>
        </div>
        <div className="flex gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20 rounded-full" onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }}>
            <Minus className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-red-500/80 rounded-full" onClick={(e) => { e.stopPropagation(); setIsOpen(false); }}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      {!isMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
            {messages.map((msg, i) => (
              <div key={i} className={cn("flex w-full", msg.role === "user" ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm",
                  msg.role === "user" 
                    ? "bg-sky-500 text-white rounded-tr-sm" 
                    : "bg-white/10 text-slate-200 border border-white/5 rounded-tl-sm"
                )}>
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex w-full justify-start">
                <div className="bg-white/10 border border-white/5 text-slate-300 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="p-3 bg-slate-900 border-t border-white/10 pt-4">
            <form onSubmit={handleSend} className="relative flex items-center">
              <Input
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Tanya soal performa hari ini..."
                className="pr-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 h-11 rounded-xl focus-visible:ring-sky-500"
                disabled={isLoading}
              />
              <Button 
                type="submit" 
                size="icon" 
                disabled={!input.trim() || isLoading}
                className="absolute right-1 top-1 h-9 w-9 rounded-lg bg-sky-500 hover:bg-sky-600 text-white transition-all disabled:opacity-50"
              >
                <Send className="w-4 h-4 ml-0.5" />
              </Button>
            </form>
            <div className="mt-2 text-center">
               <span className="text-[9px] text-slate-600 uppercase tracking-widest font-semibold flex items-center justify-center gap-1">
                 <Sparkles className="w-3 h-3" /> Powered by OpenRouter AI
               </span>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
