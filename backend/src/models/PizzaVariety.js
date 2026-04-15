const mongoose = require('mongoose');

const pizzaVarietySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    price: { type: Number, required: true },
    imageUrl: String,
    isAvailable: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('PizzaVariety', pizzaVarietySchema);
