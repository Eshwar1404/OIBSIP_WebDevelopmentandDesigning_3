const InventoryItem = require('../models/InventoryItem');
const sendEmail = require('./emailService');

const adjustStockForOrder = async (customPizza) => {
  const deductions = [
    { category: 'base', name: customPizza.base, qty: 1 },
    { category: 'sauce', name: customPizza.sauce, qty: 1 },
    { category: 'cheese', name: customPizza.cheese, qty: 1 },
    ...customPizza.veggies.map((item) => ({ category: 'veggie', name: item, qty: 1 })),
    ...((customPizza.meat || []).map((item) => ({ category: 'meat', name: item, qty: 1 })))
  ];

  for (const row of deductions) {
    const doc = await InventoryItem.findOne({ category: row.category, name: row.name });
    if (!doc || doc.stock < row.qty) {
      const err = new Error(`Insufficient stock for ${row.category}: ${row.name}`);
      err.statusCode = 400;
      throw err;
    }
    doc.stock -= row.qty;
    await doc.save();
  }
};

const sendLowStockAlerts = async () => {
  const thresholdDefault = Number(process.env.LOW_STOCK_DEFAULT_THRESHOLD || 20);
  const cooldownMinutes = Number(process.env.ALERT_COOLDOWN_MINUTES || 30);
  const cooldownMs = cooldownMinutes * 60 * 1000;

  const now = new Date();
  const lowItems = await InventoryItem.find({
    $expr: { $lt: ['$stock', { $ifNull: ['$threshold', thresholdDefault] }] }
  });

  for (const item of lowItems) {
    if (item.lastAlertAt && now.getTime() - item.lastAlertAt.getTime() < cooldownMs) {
      continue;
    }

    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `Low stock alert: ${item.name}`,
      html: `<p>Stock is low for <b>${item.name}</b> (${item.category}). Current stock: <b>${item.stock}</b>, threshold: <b>${item.threshold}</b>.</p>`
    });

    item.lastAlertAt = now;
    await item.save();
  }
};

module.exports = { adjustStockForOrder, sendLowStockAlerts };
