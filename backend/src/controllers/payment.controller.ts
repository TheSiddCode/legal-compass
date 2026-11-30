
import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import dotenv from 'dotenv';
import crypto from 'crypto';
import Case from '../models/case.model';
import Payment from '../models/payment.model';

dotenv.config();

let razorpay: Razorpay | null = null;

if (
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_SECRET
) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

// CREATE PAYMENT ORDER
export const createOrder = async (req: Request, res: Response) => {
  try {
    if (!razorpay) {
      return res.status(503).json({
        message: 'Payment service not available',
      });
    }

    const amount = Number(req.body.amount);
    const currency = String(req.body.currency || 'INR').toUpperCase();
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        message: 'User not authenticated',
      });
    }

    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
      return res.status(400).json({
        message: 'Invalid payment amount',
      });
    }

    if (currency !== 'INR') {
      return res.status(400).json({
        message: 'Only INR is supported',
      });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency: 'INR',
      receipt: `lc_${Date.now()}`,
      notes: {
        userId: String(userId),
      },
    });

    return res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);

    return res.status(500).json({
      message: 'Unable to create payment order',
    });
  }
};

// VERIFY PAYMENT
export const verifyPayment = async (req: Request, res: Response) => {
  try {
    if (!razorpay || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({
        message: 'Payment service not available',
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      lawyerId,
      title,
      description,
      amount,
    } = req.body;

    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        message: 'User not authenticated',
      });
    }

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message: 'Missing payment details',
      });
    }

    if (!lawyerId || !title || !description) {
      return res.status(400).json({
        message: 'Missing case details',
      });
    }

    // VERIFY RAZORPAY SIGNATURE
    const body = razorpay_order_id + '|' + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const suppliedBuffer = Buffer.from(razorpay_signature, 'hex');

    if (
      expectedBuffer.length !== suppliedBuffer.length ||
      !crypto.timingSafeEqual(expectedBuffer, suppliedBuffer)
    ) {
      return res.status(400).json({
        message: 'Invalid payment signature',
      });
    }

    // PREVENT DUPLICATE CASE CREATION
    const existingCase = await Case.findOne({
      paymentId: razorpay_payment_id,
    });

    if (existingCase) {
      return res.json({
        success: true,
        message: 'Case already exists',
        case: existingCase,
      });
    }

    // SAVE PAYMENT
    await Payment.create({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      amount: amount || 0,
      status: 'paid',
      userId,
    });

    // CREATE CASE
    const newCase = await Case.create({
      userId,
      lawyerId,
      title,
      description,
      paymentId: razorpay_payment_id,
      status: 'Pending',
    });

    return res.json({
      success: true,
      message: 'Payment verified & case created',
      case: newCase,
    });
  } catch (error) {
    console.error('Payment verification error:', error);

    return res.status(500).json({
      message: 'Failed to verify payment',
    });
  }
};
