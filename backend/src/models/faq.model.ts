
import mongoose, { Document, Schema } from "mongoose";

export interface IAnswer {
  lawyerId: mongoose.Types.ObjectId;
  lawyerName: string;
  answer: string;
  createdAt: Date;
}

export interface IFAQ extends Document {
  userId: mongoose.Types.ObjectId;
  userName: string;
  question: string;
  answers: IAnswer[];
  createdAt: Date;
}

const answerSchema = new Schema<IAnswer>({
  lawyerId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  lawyerName: {
    type: String,
    required: true,
  },
  answer: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const faqSchema = new Schema<IFAQ>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  question: {
    type: String,
    required: true,
    trim: true,
  },
  answers: {
    type: [answerSchema],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model<IFAQ>("FAQ", faqSchema);
