import { Request, Response } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

export const chat = async (req: Request, res: Response) => {
  try {
    if (!apiKey) {
      return res.status(503).json({ message: 'AI service is not configured' });
    }

    const { messages, category } = req.body as {
      messages?: Array<{ role: string; content: string }>;
      category?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ message: 'Provide between 1 and 30 chat messages' });
    }
    if (!messages.every((message) =>
      message &&
      ['user', 'assistant', 'system'].includes(message.role) &&
      typeof message.content === 'string' &&
      message.content.length > 0 &&
      message.content.length <= 12000
    )) {
      return res.status(400).json({ message: 'Invalid chat message format' });
    }

    const safeCategory = typeof category === 'string' && category.trim()
      ? category.trim().slice(0, 80)
      : 'general';
    const prompt = messages.map((message) =>
      `${message.role === 'system' ? 'Instructions' : message.role === 'user' ? 'User' : 'Assistant'}: ${message.content}`
    ).join('\n\n');
    const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: modelName });
    const result = await model.generateContent(
      `You are a legal information assistant specializing in ${safeCategory} law. Provide clear, careful general legal information, identify jurisdictional uncertainty, and do not present yourself as a lawyer. Encourage users to consult a qualified lawyer for advice on their specific case.\n\n${prompt}`
    );

    return res.status(200).json({
      message: { role: 'assistant', content: result.response.text() },
    });
  } catch (error) {
    console.error('AI request failed:', error);
    return res.status(502).json({ message: 'AI response could not be generated. Please try again.' });
  }
};
