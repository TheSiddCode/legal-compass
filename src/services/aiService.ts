export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ChatCompletionResponse {
  message: ChatMessage;
}

const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export const generateResponse = async (
  messages: ChatMessage[],
  category: string
): Promise<ChatCompletionResponse> => {
  const response = await fetch(`${API_URL}/api/ai/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(localStorage.getItem('authToken')
        ? { Authorization: `Bearer ${localStorage.getItem('authToken')}` }
        : {}),
    },
    body: JSON.stringify({ messages, category }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Unable to generate a response right now');
  }

  return response.json() as Promise<ChatCompletionResponse>;
};
