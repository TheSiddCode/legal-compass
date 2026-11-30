import mongoose from "mongoose";

const caseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  lawyerId: { type: mongoose.Schema.Types.ObjectId, ref: "Lawyer" },

  title: String,
  description: String,

  status: {
    type: String,
    enum: ["Pending", "Ongoing", "Resolved"],
    default: "Pending"
  },

  paymentId: String,

  updates: [
    {
      message: String,
      date: { type: Date, default: Date.now }
    }
  ]
});

export default mongoose.model("Case", caseSchema);