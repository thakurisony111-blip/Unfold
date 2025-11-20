import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles } from 'lucide-react';
import Header from './components/Header';
import MessageBubble from './components/MessageBubble';
import TypingIndicator from './components/TypingIndicator';
import Sidebar from './components/Sidebar';
import GeminiService from './services/geminiService';
import { Message, Sender, Session } from './types';

const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  // Application State
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Refs
  const geminiService = useRef<GeminiService | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize
  useEffect(() => {
    geminiService.current = new GeminiService();
    createNewSession();
  }, []);

  // Auto-scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Sync messages to current session
  useEffect(() => {
    if (!currentSessionId) return;

    setSessions(prevSessions => {
      return prevSessions.map(session => {
        if (session.id === currentSessionId) {
          // Generate a title if it's the first user message and title is generic
          let title = session.title;
          if (session.title === 'New Session' && messages.length > 1) {
             const firstUserMsg = messages.find(m => m.sender === Sender.User);
             if (firstUserMsg) {
                 title = firstUserMsg.text.slice(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '');
             }
          }
          
          return {
            ...session,
            messages: messages,
            title: title,
            updatedAt: Date.now()
          };
        }
        return session;
      });
    });
  }, [messages, currentSessionId]);

  const createNewSession = () => {
    const newId = generateId();
    const initialMessage: Message = {
      id: generateId(),
      text: "Hello. I'm here to help you explore your thoughts. What's on your mind right now?",
      sender: Sender.AI,
      timestamp: Date.now()
    };

    const newSession: Session = {
      id: newId,
      title: 'New Session',
      messages: [initialMessage],
      updatedAt: Date.now()
    };

    setSessions(prev => [...prev, newSession]);
    setCurrentSessionId(newId);
    setMessages([initialMessage]);
    geminiService.current?.startNewSession();
    setIsSidebarOpen(false);
    setError(null);
  };

  const loadSession = (sessionId: string) => {
    const session = sessions.find(s => s.id === sessionId);
    if (session) {
      setCurrentSessionId(session.id);
      setMessages(session.messages);
      geminiService.current?.resumeSession(session.messages);
      setIsSidebarOpen(false);
      setError(null);
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !geminiService.current) return;

    const userText = inputValue.trim();
    setInputValue('');
    setError(null);

    const userMsg: Message = {
      id: generateId(),
      text: userText,
      sender: Sender.User,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const aiResponseText = await geminiService.current.sendMessage(userText);
      
      const aiMsg: Message = {
        id: generateId(),
        text: aiResponseText,
        sender: Sender.AI,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setError("Something went wrong. Please check your connection and try again.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleDifferentAngle = async () => {
    if (!geminiService.current || isTyping) return;
    
    setError(null);
    setIsTyping(true);
    
    try {
      const aiResponseText = await geminiService.current.requestDifferentAngle();
      
      const aiMsg: Message = {
        id: generateId(),
        text: aiResponseText,
        sender: Sender.AI,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setError("Could not fetch a different perspective.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 font-sans">
      
      <Sidebar 
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={loadSession}
        onNewChat={createNewSession}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header 
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
            isSidebarOpen={isSidebarOpen}
        />

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 w-full max-w-3xl mx-auto">
            <div className="flex flex-col space-y-2 pb-4">
            {messages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
            ))}
            
            {isTyping && (
                <div className="flex w-full mb-6 justify-start animate-fade-in-up">
                    <div className="flex max-w-[85%] flex-row gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center mt-1">
                            <Sparkles size={16} className="text-teal-600" /> 
                        </div>
                        <TypingIndicator />
                    </div>
                </div>
            )}
            
            {error && (
                <div className="text-center p-3 mb-4 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
                {error}
                </div>
            )}
            
            <div ref={messagesEndRef} />
            </div>
        </main>

        {/* Input Area */}
        <footer className="w-full bg-white/90 backdrop-blur-lg border-t border-gray-200 p-4 md:p-6 z-10">
            <div className="max-w-3xl mx-auto flex flex-col gap-3">
            
            {messages.length > 1 && !isTyping && (
                <div className="flex justify-center">
                    <button 
                        onClick={handleDifferentAngle}
                        className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-teal-600 hover:bg-teal-50 px-3 py-1.5 rounded-full transition-all border border-slate-200 hover:border-teal-200"
                    >
                        <Sparkles size={14} />
                        Try a different angle
                    </button>
                </div>
            )}

            <div className="relative flex items-center w-full gap-2">
                <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Share a thought or problem..."
                className="flex-1 p-4 pr-12 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all shadow-sm text-slate-700 placeholder:text-slate-400"
                disabled={isTyping}
                />
                <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || isTyping}
                className="absolute right-2 p-2 bg-slate-800 text-white rounded-lg hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                <Send size={18} />
                </button>
            </div>
            <div className="text-center text-[10px] text-slate-400">
                UNFOLD asks questions to help you think. It does not provide direct solutions.
            </div>
            </div>
        </footer>
      </div>
    </div>
  );
};

export default App;