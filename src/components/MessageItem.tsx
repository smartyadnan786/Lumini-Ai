import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'motion/react';
import { Message } from '../types';
import { cn } from '../lib/utils';
import { Sparkles, User } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from '../contexts/AuthContext';

interface MessageItemProps {
  message: Message;
}

export function MessageItem({ message }: MessageItemProps) {
  const isUser = message.role === 'user';
  const { user } = useAuth();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex w-full gap-4 md:gap-6 px-4 md:px-8 py-8 transition-colors group max-w-5xl mx-auto",
        !isUser && "bg-white/[0.01]"
      )}
    >
      <Avatar className={cn(
        "h-9 w-9 rounded-xl border transition-transform group-hover:scale-105",
        isUser ? "border-slate-700 bg-slate-800" : "border-indigo-500/30 bg-indigo-500/10"
      )}>
        {isUser ? (
          <>
            <AvatarImage src={user?.photoURL || ''} referrerPolicy="no-referrer" />
            <AvatarFallback className="bg-slate-800 text-slate-400">
              <User className="h-4 w-4" />
            </AvatarFallback>
          </>
        ) : (
          <AvatarFallback className="bg-indigo-500 text-white">
            <Sparkles className="h-4 w-4" />
          </AvatarFallback>
        )}
      </Avatar>

      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-[0.2em] text-muted-foreground uppercase opacity-50 group-hover:opacity-100 transition-opacity">
            {isUser ? (user?.displayName || 'User') : 'Nexus AI'}
          </span>
        </div>
        <div className={cn(
          "markdown-body text-foreground/90 whitespace-pre-wrap",
          isUser && "bg-white/[0.03] border border-white/5 p-4 md:p-6 rounded-2xl md:rounded-3xl backdrop-blur-md shadow-lg inline-block max-w-full"
        )}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {message.content}
          </ReactMarkdown>
        </div>
      </div>
    </motion.div>
  );
}
