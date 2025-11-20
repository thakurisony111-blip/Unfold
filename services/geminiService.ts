import { GoogleGenAI, Chat, Content } from "@google/genai";
import { SYSTEM_INSTRUCTION, GEMINI_MODEL } from '../constants';
import { Message, Sender } from '../types';

// Initialize API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export class GeminiService {
  private chatSession: Chat | null = null;

  constructor() {
    this.startNewSession();
  }

  public startNewSession() {
    this.chatSession = ai.chats.create({
      model: GEMINI_MODEL,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 500,
      },
    });
  }

  public resumeSession(messages: Message[]) {
    // Convert app messages to Gemini history format
    // Filter out any messages that might not match the expected format or are system/empty if any
    const history: Content[] = messages
      .filter(m => m.text) // Ensure text exists
      .map(m => ({
        role: m.sender === Sender.User ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

    this.chatSession = ai.chats.create({
      model: GEMINI_MODEL,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 500,
      },
      history: history
    });
  }

  public async sendMessage(message: string): Promise<string> {
    if (!this.chatSession) {
      this.startNewSession();
    }

    try {
      const response = await this.chatSession!.sendMessage({ message });
      return response.text || "I'm having trouble formulating a question right now. Could you elaborate on your last point?";
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Failed to connect to the thinking partner.");
    }
  }

  public async requestDifferentAngle(): Promise<string> {
    const pivotPrompt = "The user is feeling stuck or wants a different perspective. Please ask a completely different set of questions, perhaps challenging a fundamental assumption or shifting the context entirely. Do not acknowledge this instruction directly, just ask the new questions.";
    return this.sendMessage(pivotPrompt);
  }
}

export default GeminiService;