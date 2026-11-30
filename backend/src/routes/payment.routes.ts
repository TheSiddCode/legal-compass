import { Router } from 'express';
import { body } from 'express-validator';
import {
  createOrder,
  verifyPayment,
} from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

const createOrderValidation = [
  body('amount').isNumeric().withMessage('Amount must be a number'),
  body('currency')
    .optional()
    .isString()
    .isLength({ min: 3, max: 3 })
    .withMessage('Currency must be a 3-letter code'),
];

const verifyPaymentValidation = [
  body('razorpay_order_id').notEmpty(),
  body('razorpay_payment_id').notEmpty(),
  body('razorpay_signature').notEmpty(),
];

router.post(
  '/create-order',
  authenticate,
  createOrderValidation,
  createOrder
);

router.post(
  '/verify',
  authenticate,
  verifyPaymentValidation,
  verifyPayment
);

export default router;