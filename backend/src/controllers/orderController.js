const crypto = require('crypto');
const Order = require('../models/Order');
const razorpay = require('../config/razorpay');
const { adjustStockForOrder } = require('../services/inventoryService');
const { emitOrderUpdate } = require('../services/socketService');

const createPaymentOrder = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const options = {
      amount: Number(amount) * 100,
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`
    };

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    next(error);
  }
};

const verifyPaymentSignature = ({ razorpay_order_id, razorpay_payment_id, razorpay_signature }) => {
  const generated = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');
  return generated === razorpay_signature;
};

const placeOrderAfterPayment = async (req, res, next) => {
  try {
    const { customPizza, amount, payment } = req.body;

    const isTestMode = (process.env.RAZORPAY_KEY_ID || '').startsWith('rzp_test_');
    if (!isTestMode) {
      const valid = verifyPaymentSignature(payment || {});
      if (!valid) {
        return res.status(400).json({ message: 'Invalid payment signature' });
      }
    }

    await adjustStockForOrder(customPizza);

    const order = await Order.create({
      userId: req.user.id,
      customPizza,
      amount,
      payment: {
        razorpayOrderId: payment.razorpay_order_id,
        razorpayPaymentId: payment.razorpay_payment_id,
        razorpaySignature: payment.razorpay_signature,
        status: 'paid'
      },
      status: 'order_received'
    });

    emitOrderUpdate(order);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPaymentOrder,
  placeOrderAfterPayment,
  getMyOrders
};
