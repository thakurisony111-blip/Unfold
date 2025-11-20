import React from 'react';
import { Plus, MessageSquare, X } from 'lucide-react';
import { Session } from '../types';

interface SidebarProps {
  sessions: Session[];
  currentSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessions, 
  currentSessionId, 
  onSelectSession, 
  onNewChat,
  isOpen,
  onClose
}) => {
  // Sort sessions by date descending
  const sortedSessions = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-300 transform transition-transform duration-300 ease-in-out border-r border-slate-800
        md:relative md:translate-x-0 flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* New Chat Button */}
        <div className="p-4">
          <button 
            onClick={() => {
              onNewChat();
              if (window.innerWidth < 768) onClose();
            }}
            className="w-full flex items-center gap-3 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all border border-slate-700 hover:border-slate-600 shadow-sm group"
          >
            <Plus size={20} className="text-slate-400 group-hover:text-white transition-colors" />
            <span className="font-medium text-sm">New thinking session</span>
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto px-2 py-2">
            <div className="px-4 pb-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">History</div>
            <div className="space-y-1">
            {sortedSessions.map(session => (
                <button
                key={session.id}
                onClick={() => {
                    onSelectSession(session.id);
                    if (window.innerWidth < 768) onClose();
                }}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm truncate transition-colors flex items-center gap-3
                    ${currentSessionId === session.id 
                    ? 'bg-slate-800 text-white shadow-sm' 
                    : 'hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'}
                `}
                >
                <MessageSquare size={16} className={currentSessionId === session.id ? 'text-teal-400' : 'opacity-50'} />
                <span className="truncate">{session.title || 'Untitled Session'}</span>
                </button>
            ))}
            
            {sessions.length === 0 && (
                <div className="px-4 py-8 text-center text-sm text-slate-600 italic">
                    No history yet.
                </div>
            )}
            </div>
        </div>

        {/* Mobile Close Button (only visible on mobile) */}
        <button 
            onClick={onClose}
            className="md:hidden absolute top-4 right-[-3rem] p-2 bg-white text-slate-900 rounded-full shadow-lg"
        >
            <X size={20} />
        </button>
        
        {/* Footer Profile/Info */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/30">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded bg-teal-900/50 text-teal-400 flex items-center justify-center text-xs font-bold border border-teal-900">
                    U
                </div>
                <div className="flex flex-col">
                    <span className="text-sm font-medium text-slate-200">Unfold AI</span>
                    <span className="text-xs text-slate-500">Socratic Model v1.0</span>
                </div>
            </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;