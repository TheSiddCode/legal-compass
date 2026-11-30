
import mongoose from "mongoose";

const lawyerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // Profile details
    phone: {
      type: String,
      trim: true,
    },
    specialization: {
      type: String,
      trim: true,
    },
    licenseId: {
      type: String,
      trim: true,
    },
    experience: {
      type: Number,
      default: 0,
    },
    bio: {
      type: String,
      trim: true,
    },
    profileImage: {
      type: String,
    },

    // Existing lawyer details - preserved
    rating: {
      type: Number,
      default: 0,
    },
    totalCases: {
      type: Number,
      default: 0,
    },
    casesWon: {
      type: Number,
      default: 0,
    },
    casesLost: {
      type: Number,
      default: 0,
    },
    consultationFee: {
      type: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Lawyer", lawyerSchema);
