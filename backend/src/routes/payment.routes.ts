import { Router, Request, Response, NextFunction } from 'express';
import { body, validationResult } from 'express-validator';
import { createOrder, verifyPayment } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

const validateRequest = (req: Request, res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const createOrderValidation = [
  body('amount').isFloat({ gt: 0, max: 1000000 }).withMessage('Amount must be greater than zero and no more than 1000000'),
  body('currency').optional().equals('INR').withMessage('Only INR is currently supported'),
];

const verifyPaymentValidation = [
  body('razorpay_order_id').isString().notEmpty().withMessage('Order ID is required'),
  body('razorpay_payment_id').isString().notEmpty().withMessage('Payment ID is required'),
  body('razorpay_signature').isString().notEmpty().withMessage('Signature is required'),
];

router.post('/create-order', authenticate, createOrderValidation, validateRequest, createOrder);
router.post('/verify', authenticate, verifyPaymentValidation, validateRequest, verifyPayment);

export default router;
