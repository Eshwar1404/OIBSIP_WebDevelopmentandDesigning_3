const express = require('express');
const {
  getInventory,
  upsertInventoryItem,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/inventory', getInventory);
router.post('/inventory', upsertInventoryItem);
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

module.exports = router;
