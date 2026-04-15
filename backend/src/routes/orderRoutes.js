const express = require('express');
const {
  createPaymentOrder,
  placeOrderAfterPayment,
  getMyOrders
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/payment/create-order', protect, createPaymentOrder);
router.post('/place', protect, placeOrderAfterPayment);
router.get('/my', protect, getMyOrders);

module.exports = router;
