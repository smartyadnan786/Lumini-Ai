import React from 'react';
import { Plus, MessageSquare, Trash2, LogOut, User as UserIcon, Settings, Sparkles } from 'lucide-react';
import { ChatSession } from '../types';
import { cn } from '../lib/utils';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SidebarProps {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
}

export function Sidebar({ 
  sessions, 
  currentSessionId, 
  onSelectSession, 
  onNewChat, 
  onDeleteSession,
}: SidebarProps) {
  const { user, signOut } = useAuth();

  return (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground border-r border-white/5 overflow-hidden">
      {/* Top section */}
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center gap-3 px-2 py-1.5 focus-visible:outline-none">
          <div className="w-8 h-8 rounded-lg bg-linear-to-tr from-brand-accent to-purple-400 shrink-0 flex items-center justify-center shadow-lg shadow-brand-accent/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">Nexus AI</span>
        </div>
        
        <Button
          onClick={onNewChat}
          variant="secondary"
          className="w-full justify-start gap-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all h-11"
        >
          <Plus className="w-4 h-4" />
          New Thread
        </Button>
      </div>

      <Separator className="bg-white/5 mx-4 w-auto" />

      {/* History section */}
      <ScrollArea className="flex-1 px-3 py-4">
        <div className="flex flex-col gap-1">
          <div className="px-3 py-2 text-[10px] uppercase tracking-widest font-bold text-muted-foreground/60 mb-1">
            Recent Threads
          </div>
          {sessions.length === 0 ? (
            <div className="px-3 py-8 text-xs text-muted-foreground/40 italic text-center">
              Your conversations will appear here
            </div>
          ) : (
            sessions.map(session => (
              <div
                key={session.id}
                className={cn(
                  "group relative flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all active:scale-[0.98]",
                  currentSessionId === session.id 
                    ? "bg-white/10 text-white shadow-sm ring-1 ring-white/10" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
                onClick={() => onSelectSession(session.id)}
              >
                <MessageSquare className="w-4 h-4 flex-shrink-0 opacity-50" />
                <span className="flex-1 truncate text-sm font-medium">
                  {session.title || "Untitled Chat"}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 h-7 w-7 hover:bg-destructive/20 hover:text-destructive transition-all rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))
          )}
        </div>
      </ScrollArea>

      {/* Bottom section */}
      <div className="p-4 border-t border-white/5">
        <DropdownMenu>
          <DropdownMenuTrigger 
            render={<Button variant="ghost" className="w-full h-14 p-2 justify-start gap-3 hover:bg-white/5 rounded-xl transition-all" />}
          >
            <Avatar className="h-9 w-9 border border-white/10">
              <AvatarImage src={user?.photoURL || ''} referrerPolicy="no-referrer" />
              <AvatarFallback className="bg-brand-accent/20 text-brand-accent">
                <UserIcon className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start min-w-0">
              <span className="text-sm font-bold truncate w-full text-foreground/90">{user?.displayName || 'Nexus User'}</span>
              <span className="text-[10px] text-muted-foreground truncate w-full opacity-60">nexus-pro@ai.cloud</span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64 bg-slate-900/95 border-white/10 backdrop-blur-xl rounded-2xl p-2 mb-2 ml-2" sideOffset={8}>
            <DropdownMenuLabel className="flex flex-col px-3 py-2">
              <span className="text-sm font-bold text-foreground">{user?.displayName}</span>
              <span className="text-xs text-muted-foreground font-normal">{user?.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem className="gap-2 p-3 cursor-pointer rounded-xl hover:bg-white/5 focus:bg-white/5 transition-colors">
              <UserIcon className="h-4 w-4 opacity-50" />
              <span>Profile Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="gap-2 p-3 cursor-pointer rounded-xl hover:bg-white/5 focus:bg-white/5 transition-colors">
              <Settings className="h-4 w-4 opacity-50" />
              <span>Preferences</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/5" />
            <DropdownMenuItem 
              onClick={signOut}
              className="gap-2 p-3 cursor-pointer rounded-xl text-destructive hover:bg-destructive/10 focus:bg-destructive/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="mt-3 flex items-center gap-3 px-4 py-3 rounded-xl bg-linear-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/10 text-[10px] font-bold text-brand-accent uppercase tracking-widest shadow-inner shadow-indigo-500/5">
          <div className="w-5 h-5 rounded-md bg-brand-accent/20 flex items-center justify-center font-bold text-brand-accent text-xs">
            P
          </div>
          <span className="flex-1">Nexus Pro v2.1</span>
        </div>
      </div>
    </div>
  );
}
