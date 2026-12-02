const express = require('express');
const router = express.Router();

const inventoryCtrl = require('../controllers/inventoryController');
const productCtrl = require('../controllers/productController');
const vendorCtrl = require('../controllers/vendorController');
const adminCtrl = require('../controllers/adminController');
const enquiryCtrl = require('../controllers/enquiryController');

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Motobond Industries Inventory API' });
});

// Employee & Shared Inventory Routes
router.get('/inventory', inventoryCtrl.getInventory);
router.get('/inventory/:productId/rolls', inventoryCtrl.getProductRolls);
router.post('/inventory/stock', inventoryCtrl.addStock);
router.post('/inventory/cut', inventoryCtrl.cutTape);
router.patch('/inventory/rolls/:rollId/damage', inventoryCtrl.markRollDamaged);
router.patch('/inventory/rolls/:rollId/adjust', inventoryCtrl.adjustRollLength);
router.get('/inventory/history', inventoryCtrl.getStockHistory);

// Admin Product Management Routes
router.get('/products', productCtrl.listProducts);
router.post('/products', productCtrl.createProduct);
router.put('/products/:id', productCtrl.updateProduct);
router.patch('/products/:id/toggle', productCtrl.toggleProductStatus);

// Admin Vendor Management Routes
router.get('/vendors', vendorCtrl.listVendors);
router.post('/vendors', vendorCtrl.createVendor);
router.put('/vendors/:id', vendorCtrl.updateVendor);
router.get('/vendors/:id', vendorCtrl.getVendorDetails);

// Admin Dashboard Route
router.get('/admin/dashboard', adminCtrl.getDashboard);

// Landing Page Enquiry Routes
router.post('/enquiries', enquiryCtrl.createEnquiry);
router.get('/enquiries', enquiryCtrl.listEnquiries);

module.exports = router;
