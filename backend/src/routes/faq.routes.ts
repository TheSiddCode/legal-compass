
import { Router } from "express";
import {
  getFAQs,
  createFAQ,
  answerFAQ,
} from "../controllers/faq.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// Anyone can view questions
router.get("/", getFAQs);

// Logged-in users can post questions
router.post("/", authenticate, createFAQ);

// Only authenticated lawyers can answer
router.post("/:id/answer", authenticate, answerFAQ);

export default router;
