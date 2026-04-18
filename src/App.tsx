import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInput } from './components/ChatInput';
import { MessageItem } from './components/MessageItem';
import { Message, ChatSession } from './types';
import { sendMessageStream } from './services/geminiService';
import { cn } from './lib/utils';
import { PanelLeft, Sparkles, Menu, Plus, LogIn, Search, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from './contexts/AuthContext';
import { 
  subscribeToSessions, 
  subscribeToMessages, 
  createSession, 
  saveMessage, 
  deleteSession as deleteDbSession 
} from './services/dbService';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function App() {
  const { user, loading, signInWithGoogle } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [currentMessages, setCurrentMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Subscribe to sessions when user is authenticated
  useEffect(() => {
    if (!user) {
      setSessions([]);
      setCurrentSessionId(null);
      return;
    }

    const unsubscribe = subscribeToSessions(user.uid, (newSessions) => {
      setSessions(newSessions);
      if (!currentSessionId && newSessions.length > 0) {
        setCurrentSessionId(newSessions[0].id);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Subscribe to messages for the current session
  useEffect(() => {
    if (!user || !currentSessionId) {
      setCurrentMessages([]);
      return;
    }

    const unsubscribe = subscribeToMessages(user.uid, currentSessionId, (messages) => {
      setCurrentMessages(messages);
    });

    return () => unsubscribe();
  }, [user, currentSessionId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, isLoading]);

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setCurrentMessages([]);
  };

  const handleDeleteSession = async (id: string) => {
    if (!user) return;
    try {
      await deleteDbSession(user.uid, id);
      if (currentSessionId === id) {
        setCurrentSessionId(null);
      }
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const handleSend = async (content: string) => {
    if (!user) return;
    
    let sessionId = currentSessionId;
    if (!sessionId) {
      const title = content.slice(0, 30) + (content.length > 30 ? '...' : '');
      sessionId = await createSession(user.uid, title);
      setCurrentSessionId(sessionId);
    }

    try {
      await saveMessage(user.uid, sessionId, {
        role: 'user',
        content
      });
    } catch (e) {
      console.error("Failed to save message", e);
      return;
    }

    setIsLoading(true);

    try {
      let fullContent = '';
      const stream = sendMessageStream(currentMessages, content);
      
      const aiMessagePlaceholder: Message = {
        id: 'streaming-placeholder',
        role: 'model',
        content: '',
        timestamp: Date.now()
      };
      
      setCurrentMessages(prev => [...prev, aiMessagePlaceholder]);

      for await (const chunk of stream) {
        fullContent += chunk;
        setCurrentMessages(prev => prev.map(m => m.id === 'streaming-placeholder' ? { ...m, content: fullContent } : m));
      }

      await saveMessage(user.uid, sessionId, {
        role: 'model',
        content: fullContent
      });

    } catch (error) {
      console.error(error);
      await saveMessage(user.uid, sessionId, {
        role: 'model',
        content: "Sorry, I encountered an error. Please try again."
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[100dvh] w-full flex items-center justify-center bg-background">
        <Sparkles className="w-10 h-10 text-brand-accent animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="h-[100dvh] w-full flex flex-col items-center justify-center bg-background p-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-500/10 blur-[100px]" />
          <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] rounded-full bg-purple-500/10 blur-[100px]" />
        </div>
        
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative z-10 w-full max-w-sm space-y-8"
        >
          <div className="space-y-4">
            <div className="w-20 h-20 bg-linear-to-tr from-brand-accent to-purple-400 rounded-3xl flex items-center justify-center mx-auto shadow-2xl shadow-indigo-500/20 transform hover:scale-110 transition-transform duration-500">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <div className="space-y-2">
              <h1 className="text-4xl font-black tracking-tighter italic">NEXUS AI</h1>
              <p className="text-muted-foreground text-sm font-medium uppercase tracking-[0.2em] opacity-60">Intelligence Unleashed</p>
            </div>
          </div>
          
          <div className="p-1 rounded-[2.5rem] bg-linear-to-b from-white/10 to-transparent border border-white/5 backdrop-blur-xl shadow-2xl">
            <div className="p-8 space-y-6">
              <p className="text-foreground/80 font-medium">Connect your account to access advanced AI synthesizing.</p>
              <Button 
                onClick={signInWithGoogle}
                size="lg"
                className="w-full bg-white text-black hover:bg-white/90 rounded-2xl h-14 font-bold gap-3 text-base shadow-xl"
              >
                <LogIn className="w-5 h-5" />
                Continue with Google
              </Button>
            </div>
          </div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground/30 font-bold">
            Project Lumina • v2.1.0-STABLE
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <TooltipProvider delay={0}>
      <div className="flex h-[100dvh] w-full bg-background text-foreground overflow-hidden font-sans selection:bg-brand-accent/30 selection:text-white">
        {/* Desktop Sidebar */}
        <div className={cn(
          "hidden md:flex flex-col border-r border-white/5 bg-sidebar text-sidebar-foreground transition-all duration-500 ease-in-out h-full overflow-hidden",
          isSidebarOpen ? "w-72 shadow-2xl" : "w-0"
        )}>
          <Sidebar 
            sessions={sessions}
            currentSessionId={currentSessionId}
            onSelectSession={setCurrentSessionId}
            onNewChat={handleNewChat}
            onDeleteSession={handleDeleteSession}
          />
        </div>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col min-w-0 h-full relative z-0">
          {/* Top Navigation Bar */}
          <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-8 border-b border-white/5 bg-background/5 sticky top-0 z-40 shrink-0 backdrop-blur-xl">
            <div className="flex items-center gap-2 md:gap-4 flex-1">
              {/* Mobile Sidebar Trigger */}
              <Sheet>
                <SheetTrigger 
                  render={
                    <Button variant="ghost" size="icon" className="md:hidden h-10 w-10 rounded-xl hover:bg-white/5" />
                  }
                >
                  <Menu className="h-5 w-5" />
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-80 bg-sidebar border-white/5">
                  <SheetHeader className="sr-only">
                    <SheetTitle>Navigation Menu</SheetTitle>
                  </SheetHeader>
                  <Sidebar 
                    sessions={sessions}
                    currentSessionId={currentSessionId}
                    onSelectSession={(id) => setCurrentSessionId(id)}
                    onNewChat={handleNewChat}
                    onDeleteSession={handleDeleteSession}
                  />
                </SheetContent>
              </Sheet>

              {/* Desktop Toggle */}
              <Tooltip>
                <TooltipTrigger 
                  render={
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                      className="hidden md:flex h-10 w-10 rounded-xl hover:bg-white/5 text-muted-foreground"
                    />
                  }
                >
                  <PanelLeft className={cn("h-5 w-5 transition-transform duration-300", !isSidebarOpen && "rotate-180")} />
                </TooltipTrigger>
                <TooltipContent side="right">Toggle Sidebar</TooltipContent>
              </Tooltip>

              {/* Brand Title (Mobile Display) */}
              <div className="md:hidden flex items-center gap-2 px-2 py-1 bg-white/5 rounded-lg border border-white/5">
                <Sparkles className="h-4 w-4 text-brand-accent shrink-0" />
                <span className="font-black text-sm tracking-tighter italic">NEXUS</span>
              </div>

              {/* Status Indicator (Desktop) */}
              <div className="hidden md:flex items-center gap-2 glass-dark px-3 py-1.5 rounded-full backdrop-blur-md">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                <span className="text-[10px] font-bold tracking-widest text-emerald-500/80 uppercase">Gemini 3.0 • Verified</span>
              </div>
            </div>

            <div className="flex items-center gap-2 md:gap-4 h-full">
              <Tooltip>
                <TooltipTrigger 
                  render={
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={handleNewChat}
                      className="h-10 w-10 rounded-xl hover:bg-white/5"
                    />
                  }
                >
                  <Plus className="h-5 w-5" />
                </TooltipTrigger>
                <TooltipContent side="bottom">New Chat</TooltipContent>
              </Tooltip>

              <div className="w-px h-6 bg-white/10 mx-1 md:mx-2" />
              
              <div className="flex items-center gap-2 md:gap-3">
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/5 hidden sm:flex">
                  <Search className="h-5 w-5 opacity-40" />
                </Button>
                <Avatar className="h-8 w-8 md:h-9 md:w-9 ring-2 ring-white/5 ring-offset-2 ring-offset-background">
                  <AvatarImage src={user?.photoURL || ''} />
                  <AvatarFallback className="bg-slate-800"><UserIcon className="h-4 w-4 opacity-50" /></AvatarFallback>
                </Avatar>
              </div>
            </div>
          </header>

          {/* Conversation Viewer */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth">
            {!currentSessionId && currentMessages.length === 0 ? (
              <div className="min-h-full flex flex-col items-center justify-center p-6 md:p-8 text-center max-w-4xl mx-auto space-y-12 py-16 md:py-24">
                <div className="space-y-6">
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-24 h-24 md:w-32 md:h-32 bg-linear-to-tr from-indigo-500/20 to-purple-500/20 border border-indigo-500/10 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-[0_0_80px_rgba(129,139,248,0.15)] ring-1 ring-white/5 backdrop-blur-3xl"
                  >
                    <Sparkles className="w-10 h-10 md:w-16 md:h-16 text-brand-accent drop-shadow-[0_0_15px_rgba(129,139,248,0.8)]" />
                  </motion.div>
                  <div className="space-y-3">
                    <h2 className="text-4xl md:text-7xl font-black tracking-tighter leading-tight italic">
                      How can I <span className="bg-linear-to-r from-brand-accent via-purple-400 to-indigo-500 bg-clip-text text-transparent">Nexus</span> your ideas?
                    </h2>
                    <p className="text-muted-foreground max-w-xl mx-auto text-base md:text-xl font-medium leading-relaxed opacity-70">
                      I am your high-performance synthesis engine. Ask me to architect, analyze, or imagine.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
                  {[
                    "Architect an API with TypeScript",
                    "Synthesize the quantum theory simply",
                    "Generate a futuristic creative brief",
                    "Optimize a database query flow"
                  ].map((suggestion, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(suggestion)}
                      className="p-5 text-sm text-left bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.06] hover:border-brand-accent/20 transition-all group relative overflow-hidden active:scale-95"
                    >
                      <div className="relative z-10 flex items-center justify-between">
                        <span className="font-semibold text-foreground/80">{suggestion}</span>
                        <div className="bg-brand-accent/30 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                          <Plus className="h-3 w-3 text-white" />
                        </div>
                      </div>
                      <div className="absolute inset-0 bg-linear-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="w-full h-full">
                <div className="max-w-screen-xl mx-auto">
                  {currentMessages.map((message) => (
                    <MessageItem key={message.id} message={message} />
                  ))}
                  {isLoading && currentMessages[currentMessages.length - 1]?.role === 'user' && (
                    <div className="flex w-full gap-4 md:gap-6 px-4 md:px-8 py-8 animate-in fade-in duration-500">
                      <div className="h-9 w-9 rounded-xl border border-indigo-500/20 bg-indigo-500/10 flex items-center justify-center shrink-0">
                        <Sparkles className="h-4 w-4 text-brand-accent/60" />
                      </div>
                      <div className="flex-1 space-y-4 pt-1">
                        <div className="h-2.5 bg-white/5 rounded-full w-24 animate-pulse"></div>
                        <div className="space-y-2">
                          <div className="h-3 bg-white/5 rounded-full w-full animate-pulse [animation-delay:200ms]"></div>
                          <div className="h-3 bg-white/5 rounded-full w-[90%] animate-pulse [animation-delay:400ms]"></div>
                          <div className="h-3 bg-white/5 rounded-full w-[40%] animate-pulse [animation-delay:600ms]"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} className="h-32" />
                </div>
              </div>
            )}
          </div>

          {/* Floating Action / Input Area */}
          <div className="w-full shrink-0">
            <div className="max-w-4xl w-full mx-auto p-4 md:p-8 pt-0">
              <ChatInput onSend={handleSend} disabled={isLoading} />
              <div className="flex items-center justify-center gap-4 mt-6">
                <p className="text-[10px] uppercase tracking-widest font-black text-muted-foreground/30">
                  Secure Synthetic Engine • v2.1.0
                </p>
                <div className="h-px w-8 bg-white/5" />
                <p className="text-[10px] uppercase tracking-widest font-black text-emerald-500/40">
                  Global Link: ACTIVE
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
    </TooltipProvider>
  );
}
