const express = require('express');
const { getPizzaVarieties, getCustomizationOptions } = require('../controllers/pizzaController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/varieties', protect, getPizzaVarieties);
router.get('/customization-options', protect, getCustomizationOptions);

module.exports = router;
