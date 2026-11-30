
import { Request, Response } from "express";
import { generateAIResponse, ChatMessage } from "../services/ai.service";

export const chatWithAI = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { messages, category } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({
        error: "Please provide chat messages",
      });
      return;
    }

    if (!category || typeof category !== "string") {
      res.status(400).json({
        error: "Please provide a valid category",
      });
      return;
    }

    const answer = await generateAIResponse(
      messages as ChatMessage[],
      category
    );

    res.status(200).json({
      message: {
        role: "assistant",
        content: answer,
      },
    });
  } catch (error) {
    console.error("AI Controller Error:", error);

    res.status(500).json({
      error: "Failed to generate AI response",
      message:
        error instanceof Error ? error.message : "Unknown error",
    });
  }
};
