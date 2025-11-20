import React from 'react';
import { Menu } from 'lucide-react';

interface HeaderProps {
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-gray-100 h-16 flex items-center justify-between px-4 md:px-8 w-full">
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className="md:hidden p-2 -ml-2 text-slate-500 hover:text-slate-900 rounded-lg transition-colors"
        >
          <Menu size={24} />
        </button>
        
        <div className="flex items-baseline gap-2 select-none">
            <h1 className="font-light text-2xl tracking-[0.2em] text-slate-900 uppercase">Unfold</h1>
        </div>
      </div>
      
      <div className="text-xs text-slate-400 font-medium tracking-wide hidden sm:block">
        THINKING PARTNER
      </div>
    </header>
  );
};

export default Header;