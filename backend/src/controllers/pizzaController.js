const PizzaVariety = require('../models/PizzaVariety');
const InventoryItem = require('../models/InventoryItem');

const getPizzaVarieties = async (req, res, next) => {
  try {
    const rows = await PizzaVariety.find({ isAvailable: true }).sort({ createdAt: -1 });
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

const getCustomizationOptions = async (req, res, next) => {
  try {
    const rows = await InventoryItem.find({ stock: { $gt: 0 } }).sort({ category: 1, name: 1 });
    const grouped = {
      base: rows.filter((x) => x.category === 'base'),
      sauce: rows.filter((x) => x.category === 'sauce'),
      cheese: rows.filter((x) => x.category === 'cheese'),
      veggie: rows.filter((x) => x.category === 'veggie'),
      meat: rows.filter((x) => x.category === 'meat')
    };
    res.json(grouped);
  } catch (error) {
    next(error);
  }
};

module.exports = { getPizzaVarieties, getCustomizationOptions };
