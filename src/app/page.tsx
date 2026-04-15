"use client"
import { useSession } from "next-auth/react"
import { Sidebar } from "@/components/Layout/Sidebar"
import { useChat } from "@ai-sdk/react"
import { useEffect, useState, useRef } from "react"
import { Loader2, ArrowUp, Square } from "lucide-react"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

import { MessageBubble } from "@/components/Chat/MessageBubble"

export default function Home() {
  const { data: session, status } = useSession()
  const [activeChatId, setActiveChatId] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string>("gpt-4o-mini")

  const { 
    messages, 
    input, 
    handleInputChange, 
    handleSubmit,
    append,
    isLoading, 
    stop,
    setMessages 
  } = useChat({
    api: '/api/chat',
    body: {
      conversation_id: activeChatId,
      model: selectedModel
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`)
    }
  }) as any;

  console.log("=== USECHAT DEBUG KEYS ===", Object.keys(useChat({ api: '/api/chat' }) || {}));

  const [localInput, setLocalInput] = useState("");
  const displayInput = typeof input === 'string' ? input : localInput;

  const onInputChangeWrapper = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setLocalInput(e.target.value);
    if (typeof handleInputChange === 'function') {
      handleInputChange(e);
    }
  };

  const onSubmitWrapper = async (e?: React.FormEvent | React.KeyboardEvent) => {
    e?.preventDefault();
    if (!displayInput.trim()) return;
    
    // Completely bypass @ai-sdk/react hooks which are failing gracefully during hydration
    const userMessageContent = displayInput;
    setLocalInput("");
    const userMsg = { id: crypto.randomUUID(), role: 'user', content: userMessageContent };
    
    // Explicit optimistic UI update
    setMessages([...messages, userMsg]);
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          conversation_id: activeChatId,
          model: selectedModel
        })
      });
      
      if (!res.ok) throw new Error("API request failed");
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      const assistantMsg = { id: crypto.randomUUID(), role: 'assistant', content: "", toolInvocations: [] };
      
      setMessages(prev => [...prev, assistantMsg]);
      
      let buffer = "";
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        
        // Use a clean RegExp to parse OpenAI SSE protocol 'data: {...}\n\n'
        const lines = buffer.split('\n');
        buffer = lines.pop() || ""; // keep incomplete line in buffer
        
        let newContent = "";
        let toolUpdated = false;

        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const parsed = JSON.parse(line.substring(6));
              
              if (parsed.type === "metadata" && parsed.conversation_id) {
                if (!activeChatId) setActiveChatId(parsed.conversation_id);
              } else if (parsed.type === "status" && parsed.message) {
                assistantMsg.toolInvocations.push({
                  toolCallId: crypto.randomUUID(),
                  toolName: parsed.message.replace('...', ''),
                  state: 'call'
                });
                toolUpdated = true;
              } else if (parsed.choices && parsed.choices[0]?.delta?.content) {
                 assistantMsg.toolInvocations.forEach((t: any) => { 
                   if (t.state === 'call') { t.state = 'result'; toolUpdated = true; }
                 });
                 newContent += parsed.choices[0].delta.content;
              }
            } catch (e) { /* ignore chunk errors */ }
          }
        }
        
        if (newContent || toolUpdated) {
          assistantMsg.content += newContent;
          setMessages(prev => prev.map(m => m.id === assistantMsg.id ? { ...assistantMsg } : m));
        }
      }
    } catch (e) {
      toast.error("Failed to send message: " + String(e));
    }
  };

  const handleEnterKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (displayInput.trim()) {
        onSubmitWrapper(e);
      }
    }
  }

  // ... (rest remains unchanged except map)
  const formRef = useRef<HTMLFormElement>(null)

  if (status === "loading") {
    return <div className="h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-[#5942E9] w-8 h-8" /></div>
  }

  if (status === "unauthenticated") {
    if (typeof window !== "undefined") window.location.href = "/login"
    return null
  }

  const handleNewChat = () => {
    setActiveChatId(null)
    setMessages([])
  }

  const handleSelectChat = async (id: string) => {
    setActiveChatId(id)
    setMessages([])
    try {
      const res = await fetch(`/api/history/${id}`)
      if (res.ok) {
        const data = await res.json()
        if (data.messages && Array.isArray(data.messages)) {
          setMessages(data.messages.map((m: any) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            createdAt: new Date(m.created_at)
          })))
        }
      }
    } catch (e) {
      import("sonner").then(({ toast }) => toast.error("Failed to load chat history"))
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 relative">
      <Sidebar activeChatId={activeChatId} onSelectChat={handleSelectChat} onNewChat={handleNewChat} />
      
      <main className="flex-1 flex flex-col relative z-10 w-full md:w-auto">
        <div className="absolute top-4 right-4 z-20">
          <select 
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="bg-white border border-[#5942E9]/20 rounded-lg px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#5942E9] font-medium shadow-sm"
          >
            <option value="gemini-3.1-flash-lite-preview" className="bg-white text-slate-800">Gemini 3.1 Flash Lite</option>
            <option value="gpt-4o-mini" className="bg-white text-slate-800">GPT-4o Mini</option>
            <option value="claude-haiku-4-5" className="bg-white text-slate-800">Claude Haiku 4.5</option>
            <option value="gpt-4o" className="bg-white text-slate-800">GPT-4o</option>
            <option value="gemini-2.5-flash-lite" className="bg-white text-slate-800">Gemini 2.5 Flash Lite</option>
            <option value="claude-sonnet-4-6" className="bg-white text-slate-800">Claude Sonnet 4.6</option>
          </select>
        </div>
        
        <div className="flex-1 overflow-y-auto w-full p-4 md:p-8 space-y-6 scroll-smooth">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <h2 className="text-3xl font-light tracking-tight text-slate-400">How can I help you today?</h2>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-8 pb-32">
              {messages.map(m => (
                <MessageBubble key={m.id} message={m} />
              ))}
            </div>
          )}
        </div>

        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-50 via-slate-50/90 to-transparent p-4 md:p-8 pt-20 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            <form 
              ref={formRef}
              onSubmit={onSubmitWrapper}
              className="relative flex items-center bg-white border border-[#5942E9]/20 rounded-2xl p-2 shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all focus-within:ring-2 focus-within:ring-[#5942E9]/30 focus-within:border-[#5942E9]"
            >
              <Textarea
                value={displayInput}
                onChange={onInputChangeWrapper}
                onKeyDown={handleEnterKey}
                placeholder="Ask ZimShire anything..."
                className="min-h-[44px] max-h-32 w-full resize-none border-0 bg-transparent text-slate-800 focus-visible:ring-0 placeholder:text-slate-400 py-3 px-4 shadow-none font-medium"
                rows={1}
              />
              <div className="px-2">
                {isLoading ? (
                  <Button 
                    type="button" 
                    onClick={stop} 
                    variant="ghost" 
                    size="icon" 
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-red-500/20 hover:text-red-400 text-white border border-white/5 transition-all"
                    title="Abort Generation"
                  >
                    <Square className="h-4 w-4 fill-current" />
                  </Button>
                ) : (
                  <Button 
                    type="submit" 
                    disabled={!displayInput.trim()}
                    size="icon" 
                    className="w-10 h-10 rounded-xl bg-[#5942E9] text-white hover:bg-[#4b36d3] shadow-lg disabled:opacity-50 transition-all font-semibold"
                  >
                    <ArrowUp className="h-5 w-5" />
                  </Button>
                )}
              </div>
            </form>
            <div className="text-center mt-3">
              <span className="text-[10px] text-neutral-600 font-medium tracking-wide">ZimShire AI • Premium Investment Research</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
