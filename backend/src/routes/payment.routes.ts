import { Router } from 'express';
import { body } from 'express-validator';
import { createOrder, verifyPayment } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

const createOrderValidation = [
  body('amount').isFloat({ gt: 0, max: 1000000 }).withMessage('Amount must be greater than zero and no more than 1000000'),
  body('currency').optional().equals('INR').withMessage('Only INR is currently supported'),
];

const verifyPaymentValidation = [
  body('razorpay_order_id').isString().notEmpty().withMessage('Order ID is required'),
  body('razorpay_payment_id').isString().notEmpty().withMessage('Payment ID is required'),
  body('razorpay_signature').isString().notEmpty().withMessage('Signature is required'),
];

router.post('/create-order', authenticate, createOrderValidation, createOrder);
router.post('/verify', authenticate, verifyPaymentValidation, verifyPayment);

export default router;
