"use client"
import useSWR from 'swr'
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageSquare, PlusCircle, LogOut, Loader2, BrainCircuit, Trash2 } from "lucide-react"
import { signOut, useSession } from "next-auth/react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

const fetcher = (url: string) => fetch(url).then(res => res.json())

export function Sidebar({ 
  activeChatId, 
  onSelectChat, 
  onNewChat 
}: { 
  activeChatId?: string | null,
  onSelectChat: (id: string) => void,
  onNewChat: () => void 
}) {
  const { data: session } = useSession()
  const { data: history, isLoading } = useSWR(session?.user?.id ? '/api/history' : null, fetcher)

  return (
    <div className="w-64 h-full border-r border-slate-200 bg-white flex flex-col hidden md:flex shrink-0 z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-5 flex items-center gap-3 border-b border-slate-100">
        <BrainCircuit className="w-6 h-6 text-[#5942E9]" />
        <h1 className="text-xl font-bold tracking-tight text-slate-900">ZimShire</h1>
      </div>
      
      <div className="p-3">
        <Button 
          variant="outline" 
          onClick={onNewChat}
          className="w-full justify-start text-[#5942E9] border-[#5942E9]/20 bg-[#5942E9]/5 hover:bg-[#5942E9]/10 transition-all font-semibold rounded-xl h-10 shadow-sm"
        >
          <PlusCircle className="mr-2 h-4 w-4 text-[#5942E9]" />
          New Chat
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 pb-4">
        <div className="space-y-1 mt-2">
          {isLoading && (
            <div className="flex justify-center p-4">
              <Loader2 className="h-5 w-5 animate-spin text-sky-500/50" />
            </div>
          )}
          {Array.isArray(history) && history.length === 0 && (
            <p className="text-xs text-slate-500 text-center p-4 font-medium">No recent chats.</p>
          )}
          {history && !Array.isArray(history) && !isLoading && (
            <p className="text-xs text-red-500 text-center p-4 font-medium">Error loading history.</p>
          )}
          {Array.isArray(history) && history.map((chat: any) => (
            <div key={chat.id} className="relative group">
              <Button
                variant="ghost"
                onClick={() => onSelectChat(chat.id)}
                className={cn(
                  "w-full justify-start font-medium truncate rounded-lg h-9 text-sm transition-all pr-8",
                  activeChatId === chat.id 
                    ? "bg-[#5942E9] text-white shadow-md shadow-[#5942E9]/20" 
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                )}
                title={chat.title}
              >
                <MessageSquare className={cn("mr-2 h-4 w-4 shrink-0", activeChatId === chat.id ? "text-white" : "text-slate-400")} />
                <span className="truncate">{chat.title || 'Untitled Chat'}</span>
              </Button>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  if (!confirm("Are you sure you want to delete this chat?")) return;
                  try {
                    await fetch(`/api/history/${chat.id}`, { method: 'DELETE' });
                    import('swr').then(({ mutate }) => mutate('/api/history'));
                    if (activeChatId === chat.id) onNewChat();
                  } catch (err) {
                    toast.error("Failed to delete chat");
                  }
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-50 transition-all z-10"
                title="Delete Chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-slate-100 space-y-4 bg-slate-50/50">
        <div className="flex items-center space-x-3 px-2">
          <div className="w-8 h-8 rounded-full bg-[#5942E9]/10 border border-[#5942E9]/20 flex items-center justify-center text-[#5942E9] font-bold text-sm shrink-0 shadow-sm">
            {session?.user?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex-1 truncate text-sm text-slate-700 font-semibold">
            {session?.user?.name}
          </div>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors h-9 rounded-lg font-medium"
          onClick={() => signOut()}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  )
}
