
import { Request, Response } from "express";
import mongoose from "mongoose";
import FAQ, { IAnswer } from "../models/faq.model";

export const getFAQs = async (req: Request, res: Response) => {
  try {
    const faqs = await FAQ.find().sort({ createdAt: -1 });
    res.status(200).json(faqs);
  } catch (error) {
    console.error("Get FAQs error:", error);
    res.status(500).json({ message: "Failed to fetch FAQs" });
  }
};

export const createFAQ = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      res.status(401).json({ message: "Please login first" });
      return;
    }

    const { question } = req.body;

    if (!question || typeof question !== "string" || !question.trim()) {
      res.status(400).json({ message: "Please enter a valid question" });
      return;
    }

    const faq = await FAQ.create({
      userId: user._id,
      userName: user.name,
      question: question.trim(),
      answers: [],
    });

    res.status(201).json(faq);
  } catch (error) {
    console.error("Create FAQ error:", error);
    res.status(500).json({ message: "Failed to post question" });
  }
};

export const answerFAQ = async (req: Request, res: Response) => {
  try {
    const user = req.user;

    if (!user) {
      res.status(401).json({ message: "Please login first" });
      return;
    }

    if (user.role !== "Lawyer") {
      res.status(403).json({
        message: "Only lawyers can answer questions",
      });
      return;
    }

    const { answer } = req.body;

    if (!answer || typeof answer !== "string" || !answer.trim()) {
      res.status(400).json({ message: "Please enter a valid answer" });
      return;
    }

    const faq = await FAQ.findById(req.params.id);

    if (!faq) {
      res.status(404).json({ message: "Question not found" });
      return;
    }

    const newAnswer: IAnswer = {
  lawyerId: new mongoose.Types.ObjectId(String(user._id)),
  lawyerName: user.name,
  answer: answer.trim(),
  createdAt: new Date(),
};

    faq.answers.push(newAnswer);
    await faq.save();

    res.status(201).json({
      answer: faq.answers[faq.answers.length - 1],
    });
  } catch (error) {
    console.error("Answer FAQ error:", error);
    res.status(500).json({ message: "Failed to post answer" });
  }
};
