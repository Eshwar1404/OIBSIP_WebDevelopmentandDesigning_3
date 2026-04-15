require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const InventoryItem = require('../models/InventoryItem');
const PizzaVariety = require('../models/PizzaVariety');

const inventorySeed = [
  ['Thin Crust', 'base', 60],
  ['Thick Crust', 'base', 60],
  ['Cheese Burst Base', 'base', 60],
  ['Whole Wheat Base', 'base', 60],
  ['Gluten Free Base', 'base', 60],
  ['Classic Tomato', 'sauce', 80],
  ['Spicy Arrabbiata', 'sauce', 80],
  ['Pesto', 'sauce', 80],
  ['Barbeque', 'sauce', 80],
  ['White Garlic', 'sauce', 80],
  ['Mozzarella', 'cheese', 70],
  ['Cheddar', 'cheese', 70],
  ['Parmesan', 'cheese', 70],
  ['Feta', 'cheese', 70],
  ['Vegan Cheese', 'cheese', 70],
  ['Onion', 'veggie', 150],
  ['Capsicum', 'veggie', 150],
  ['Mushroom', 'veggie', 150],
  ['Olives', 'veggie', 150],
  ['Jalapeno', 'veggie', 150],
  ['Sweet Corn', 'veggie', 150],
  ['Paneer Cubes', 'veggie', 150],
  ['Chicken Pepperoni', 'meat', 100],
  ['Chicken Sausage', 'meat', 100]
];

const varietySeed = [
  { name: 'Margherita', description: 'Classic tomato and mozzarella', price: 199 },
  { name: 'Farmhouse', description: 'Loaded with veggies', price: 299 },
  { name: 'Peppy Paneer', description: 'Paneer and red paprika', price: 319 },
  { name: 'BBQ Chicken', description: 'Smoky BBQ chicken delight', price: 359 },
  { name: 'Mexican Green Wave', description: 'Mexican herbs and veggies', price: 329 }
];

const run = async () => {
  await connectDB();

  for (const [name, category, stock] of inventorySeed) {
    await InventoryItem.findOneAndUpdate(
      { name, category },
      { $set: { name, category, stock, threshold: 20 } },
      { upsert: true }
    );
  }

  for (const item of varietySeed) {
    await PizzaVariety.findOneAndUpdate({ name: item.name }, { $set: item }, { upsert: true });
  }

  console.log('Seed data upserted');
  await mongoose.connection.close();
};

run();
