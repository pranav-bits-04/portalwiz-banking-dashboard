import { apiClient } from './apiClient';

export interface ChatRequestPayload {
  messages: Array<{
    role: 'user' | 'assistant';
    text: string;
  }>;
  selectedModel?: 'gemini-3.5-flash' | 'gemini-3.1-pro-preview';
  useHighThinking?: boolean;
}

export interface ChatResponsePayload {
  reply: string;
  modelUsed: string;
}

export const aiAdvisorService = {
  /**
   * Dispatches conversation history to the server-side Gemini intelligence engine
   */
  sendMessage: async (payload: ChatRequestPayload): Promise<ChatResponsePayload> => {
    return apiClient.post<ChatResponsePayload>('/api/chat', payload);
  },
};
