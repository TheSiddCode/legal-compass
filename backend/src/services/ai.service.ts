
import { GoogleGenAI } from "@google/genai";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

const wait = (ms: number) =>
  new Promise(resolve => setTimeout(resolve, ms));

const isTemporaryError = (error: unknown): boolean => {
  const message =
    error instanceof Error ? error.message : String(error);

  return /503|UNAVAILABLE|high demand|overloaded/i.test(message);
};

export const generateAIResponse = async (
  messages: ChatMessage[],
  category: string
): Promise<string> => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
You are Legal Compass, an AI legal assistant
specialized in ${category} law.
Assume Indian law unless specified otherwise.
Give clear and helpful legal information.

${messages.map(msg => `${msg.role}: ${msg.content}`).join("\n\n")}
`;

  const models = [
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
  ];

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Trying Gemini model: ${model}`);

        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });

        if (!response.text) {
          throw new Error("Empty response from Gemini");
        }

        return response.text;

      } catch (error) {
        if (!isTemporaryError(error)) {
          throw error;
        }

        console.error(
          `${model} temporarily unavailable. Attempt ${attempt}/2`
        );

        if (attempt === 1) {
          await wait(2000);
        }
      }
    }
  }

  throw new Error(
    "AI service is temporarily busy. Please try again shortly."
  );
};
