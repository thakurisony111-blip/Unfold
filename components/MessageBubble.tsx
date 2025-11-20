import React from 'react';
import { Message, Sender } from '../types';
import { Bot, User } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isAI = message.sender === Sender.AI;

  return (
    <div 
      className={`flex w-full mb-6 ${isAI ? 'justify-start' : 'justify-end'} animate-fade-in-up`}
    >
      <div className={`flex max-w-[85%] md:max-w-[75%] ${isAI ? 'flex-row' : 'flex-row-reverse'} gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1 ${
          isAI ? 'bg-teal-100 text-teal-700' : 'bg-slate-200 text-slate-600'
        }`}>
          {isAI ? <Bot size={18} /> : <User size={18} />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col ${isAI ? 'items-start' : 'items-end'}`}>
          <div 
            className={`px-5 py-3.5 rounded-2xl text-base leading-relaxed shadow-sm whitespace-pre-wrap ${
              isAI 
                ? 'bg-white border border-gray-100 text-gray-800 rounded-tl-none' 
                : 'bg-slate-800 text-slate-50 rounded-tr-none'
            }`}
          >
            {message.text}
          </div>
          <span className="text-xs text-gray-400 mt-1 px-1">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

      </div>
    </div>
  );
};

export default MessageBubble;