export enum Sender {
  User = 'user',
  AI = 'model'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: number;
}

export interface Session {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
}

export interface ChatState {
  messages: Message[];
  isTyping: boolean;
  error: string | null;
}

export type QuestionType = 
  | 'clarifying' 
  | 'assumption-exploring' 
  | 'consequence-probing' 
  | 'perspective-shifting' 
  | 'constraint-challenging';