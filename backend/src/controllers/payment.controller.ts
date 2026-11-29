import { Request, Response } from 'express';
import Razorpay from 'razorpay';
import { createHmac, timingSafeEqual } from 'crypto';

const razorpay = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

export const createOrder = async (req: Request, res: Response) => {
  try {
    if (!razorpay) {
      return res.status(503).json({ message: 'Payment service is not configured' });
    }

    const amount = Number(req.body.amount);
    const currency = String(req.body.currency || 'INR').toUpperCase();
    const userId = req.user?._id?.toString();

    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) {
      return res.status(400).json({ message: 'Amount must be greater than zero and no more than 1000000' });
    }
    if (currency !== 'INR') {
      return res.status(400).json({ message: 'Only INR payments are currently supported' });
    }

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt: `lc_${Date.now()}_${userId.slice(-6)}`,
      notes: { userId },
    });

    return res.status(201).json(order);
  } catch (error) {
    console.error('Create order failed:', error);
    return res.status(500).json({ message: 'Unable to create payment order' });
  }
};

export const verifyPayment = async (req: Request, res: Response) => {
  try {
    if (!razorpay || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({ message: 'Payment service is not configured' });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const userId = req.user?._id?.toString();
    if (!userId) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every(
      (value) => typeof value === 'string' && value.length > 0
    )) {
      return res.status(400).json({ message: 'Payment verification details are required' });
    }

    const order = await razorpay.orders.fetch(razorpay_order_id);
    if (order.notes?.userId !== userId) {
      return res.status(403).json({ message: 'This payment order does not belong to this user' });
    }

    const expected = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    const supplied = razorpay_signature as string;

    const expectedBuffer = Buffer.from(expected, 'hex');
    const suppliedBuffer = Buffer.from(supplied, 'hex');
    if (expectedBuffer.length !== suppliedBuffer.length || !timingSafeEqual(expectedBuffer, suppliedBuffer)) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    return res.status(200).json({ success: true, message: 'Payment verified successfully' });
  } catch (error) {
    console.error('Payment verification failed:', error);
    return res.status(400).json({ message: 'Unable to verify payment' });
  }
};
