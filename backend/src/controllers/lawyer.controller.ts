
import { Request, Response } from "express";
import mongoose from "mongoose";
import Lawyer from "../models/lawyer.model";

export const getLawyerProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid lawyer ID" });
    }

    const lawyer = await Lawyer.findOne({ userId });

    if (!lawyer) {
      return res.status(404).json({ message: "Lawyer profile not found" });
    }

    return res.status(200).json({
      success: true,
      profile: lawyer,
    });
  } catch (error) {
    console.error("Get lawyer profile error:", error);
    return res.status(500).json({ message: "Failed to fetch lawyer profile" });
  }
};

export const createOrUpdateLawyerProfile = async (
  req: Request,
  res: Response
) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (user.role !== "Lawyer") {
      return res.status(403).json({ message: "Only lawyers can create a profile" });
    }

    const { phone, specialization, licenseId, experience, bio } = req.body;

    if (!phone || !specialization || !licenseId || experience === undefined || !bio) {
      return res.status(400).json({
        message: "Please provide all required profile details",
      });
    }

    const profileData = {
      phone,
      specialization,
      licenseId,
      experience: Number(experience),
      bio,
    };

    const userId = new mongoose.Types.ObjectId(String(user._id));

const profile = await Lawyer.findOneAndUpdate(
  { userId },
  {
    $set: profileData,
    $setOnInsert: { userId },
  },
  {
    new: true,
    upsert: true,
    runValidators: true,
  }
);

    return res.status(200).json({
      success: true,
      message: "Lawyer profile saved successfully",
      profile,
    });
  } catch (error) {
    console.error("Create/update lawyer profile error:", error);
    return res.status(500).json({ message: "Failed to save lawyer profile" });
  }
};
