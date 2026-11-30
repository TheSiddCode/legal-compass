
import { Router } from "express";
import {
  getLawyerProfile,
  createOrUpdateLawyerProfile,
} from "../controllers/lawyer.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// Get lawyer profile
router.get("/:id", authenticate, getLawyerProfile);

// Create or update lawyer profile
router.post("/", authenticate, createOrUpdateLawyerProfile);

export default router;
