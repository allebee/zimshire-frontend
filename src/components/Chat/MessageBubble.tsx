"use client"
import { memo } from 'react'
import { type Message } from '@ai-sdk/react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { BrainCircuit, ThumbsUp, ThumbsDown, Loader2, CheckCircle2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'sonner'

export const MessageBubble = memo(function MessageBubble({ message }: { message: Message }) {
  const handleFeedback = async (isPositive: boolean) => {
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message_id: message.id,
          positive: isPositive
        })
      });
      if (!res.ok) throw new Error("Failed to send");
      toast.success(isPositive ? "Thanks for the feedback!" : "Feedback recorded.", {
        description: "We use this to improve ZimShire."
      });
    } catch(e) {
      toast.error("Failed to submit feedback.");
    }
  }

  return (
    <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div className={`px-6 py-5 rounded-2xl max-w-[90%] md:max-w-[85%] transition-all ${
        message.role === 'user' 
          ? 'bg-[#5942E9] text-white shadow-[0_4px_14px_0_rgba(89,66,233,0.39)]' 
          : 'bg-white border border-slate-200 shadow-sm text-slate-800'
      }`}>
        {message.role === 'assistant' && (
           <div className="flex items-center space-x-2 mb-3 text-[#5942E9]">
             <BrainCircuit className="w-5 h-5" />
             <span className="font-bold text-sm tracking-wide">ZimShire</span>
           </div>
        )}
        
        {/* Tool Invocations Badge Rendering */}
        {message.toolInvocations && message.toolInvocations.length > 0 && (
          <div className="mb-4 space-y-2">
            {message.toolInvocations.map(tool => (
              <motion.div 
                key={tool.toolCallId}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-2 text-xs font-semibold rounded-lg bg-sky-50 text-sky-700 border border-sky-100 w-fit px-3 py-1.5 shadow-sm"
              >
                {tool.state === 'result' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-sky-500" />
                ) : (
                  <Loader2 className="w-3.5 h-3.5 text-sky-500 animate-spin" />
                )}
                <span className="text-sky-700">
                  {tool.state === 'result' 
                    ? `Finished ${tool.toolName.replace(/_/g, ' ')}`
                    : `Running ${tool.toolName.replace(/_/g, ' ')}...`}
                </span>
              </motion.div>
            ))}
          </div>
        )}

        <div className={`prose max-w-none prose-p:leading-relaxed ${
          message.role === 'user' 
            ? 'prose-invert text-white' 
            : 'text-slate-700 prose-headings:text-slate-900 prose-a:text-[#5942E9] prose-strong:text-slate-900 prose-code:text-[#5942E9] prose-code:bg-[#5942E9]/5 prose-pre:bg-slate-900 prose-pre:text-slate-50 prose-th:bg-slate-100 prose-td:border-slate-200'
        }`}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Feedback Module */}
        {message.role === 'assistant' && message.content && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
            <button 
              onClick={() => handleFeedback(true)}
              className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-md transition-colors"
            >
              <ThumbsUp className="w-4 h-4" />
            </button>
            <button 
              onClick={() => handleFeedback(false)}
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
            >
              <ThumbsDown className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
})
