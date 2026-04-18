import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { Button } from '@/components/ui/button';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  useEffect(() => {
    adjustHeight();
  }, [value]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (value.trim() && !disabled) {
      onSend(value.trim());
      setValue('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form 
      onSubmit={handleSubmit}
      className={cn(
        "relative flex items-end gap-2 p-3 rounded-3xl bg-white/[0.04] border border-white/10 backdrop-blur-3xl transition-all duration-500 focus-within:border-brand-accent/40 focus-within:bg-white/[0.06] shadow-[0_0_50px_rgba(0,0,0,0.3)] group",
        disabled && "opacity-50 pointer-events-none"
      )}
    >
      <textarea
        ref={textareaRef}
        rows={1}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type your message..."
        className="flex-1 bg-transparent border-none focus:ring-0 resize-none py-2.5 px-3 text-base max-h-[200px] placeholder:text-muted-foreground/30 font-medium"
      />
      <Button
        type="submit"
        size="icon"
        disabled={!value.trim() || disabled}
        className={cn(
          "w-11 h-11 rounded-2xl transition-all duration-500 shrink-0",
          value.trim() 
            ? "bg-brand-accent text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 active:scale-95 border-none" 
            : "bg-white/5 text-muted-foreground/20"
        )}
      >
        <ArrowUp className="w-5 h-5 stroke-[2.5]" />
      </Button>
    </form>
  );
}
