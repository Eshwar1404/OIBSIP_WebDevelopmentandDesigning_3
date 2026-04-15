const InventoryItem = require('../models/InventoryItem');
const Order = require('../models/Order');
const { emitOrderUpdate } = require('../services/socketService');

const getInventory = async (req, res, next) => {
  try {
    const rows = await InventoryItem.find().sort({ category: 1, name: 1 });
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

const upsertInventoryItem = async (req, res, next) => {
  try {
    const { name, category, stock, threshold } = req.body;
    const row = await InventoryItem.findOneAndUpdate(
      { name, category },
      { $set: { stock, threshold } },
      { upsert: true, new: true }
    );
    res.json(row);
  } catch (error) {
    next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const rows = await Order.find().populate('userId', 'name email').sort({ createdAt: -1 });
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const valid = ['order_received', 'in_kitchen', 'sent_to_delivery'];
    if (!valid.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    if (!order) return res.status(404).json({ message: 'Order not found' });

    emitOrderUpdate(order);
    res.json(order);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getInventory,
  upsertInventoryItem,
  getAllOrders,
  updateOrderStatus
};
