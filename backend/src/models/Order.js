const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{ type: mongoose.Schema.Types.ObjectId, ref: 'PizzaVariety' }],
    customPizza: {
      base: { type: String, required: true },
      sauce: { type: String, required: true },
      cheese: { type: String, required: true },
      veggies: [{ type: String }],
      meat: [{ type: String }]
    },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    payment: {
      razorpayOrderId: String,
      razorpayPaymentId: String,
      razorpaySignature: String,
      status: {
        type: String,
        enum: ['created', 'paid', 'failed'],
        default: 'created'
      }
    },
    status: {
      type: String,
      enum: ['order_received', 'in_kitchen', 'sent_to_delivery'],
      default: 'order_received'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
