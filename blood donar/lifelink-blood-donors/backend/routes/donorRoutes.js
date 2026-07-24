// routes/donorRoutes.js
const express = require('express');
const router = express.Router();

const donorController = require('../controllers/donorController');
const { validateDonor } = require('../middleware/validation');

// POST /api/donors - register a new donor (validated server-side)
router.post('/', validateDonor, donorController.registerDonor);

// GET /api/donors - list all donors
router.get('/', donorController.getAllDonors);

// GET /api/donors/:id - get a single donor
router.get('/:id', donorController.getDonorById);

// DELETE /api/donors/:id - delete a donor
router.delete('/:id', donorController.deleteDonor);

module.exports = router;
