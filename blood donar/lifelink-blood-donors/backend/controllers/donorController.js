// controllers/donorController.js
// Business logic + request/response handling. Talks to the model layer only —
// never writes raw SQL directly here.

const donorModel = require('../models/donorModel');

const donorController = {
  /**
   * POST /api/donors
   */
  async registerDonor(req, res) {
    try {
      const existing = await donorModel.findByMobileNumber(req.body.mobile_number);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'A donor with this mobile number is already registered.',
        });
      }

      const donorId = await donorModel.createDonor(req.body);
      const donor = await donorModel.getDonorById(donorId);

      return res.status(201).json({
        success: true,
        message: 'Donor registered successfully.',
        data: donor,
      });
    } catch (err) {
      // Catch the DB-level UNIQUE constraint too, in case of a race condition
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          message: 'A donor with this mobile number is already registered.',
        });
      }
      console.error('Error registering donor:', err.message);
      return res.status(500).json({
        success: false,
        message: 'Internal server error while registering donor.',
      });
    }
  },

  /**
   * GET /api/donors
   */
  async getAllDonors(req, res) {
    try {
      const donors = await donorModel.getAllDonors();
      return res.status(200).json({ success: true, count: donors.length, data: donors });
    } catch (err) {
      console.error('Error fetching donors:', err.message);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  /**
   * GET /api/donors/:id
   */
  async getDonorById(req, res) {
    try {
      const { id } = req.params;
      if (!/^\d+$/.test(id)) {
        return res.status(400).json({ success: false, message: 'Invalid donor id.' });
      }

      const donor = await donorModel.getDonorById(id);
      if (!donor) {
        return res.status(404).json({ success: false, message: 'Donor not found.' });
      }
      return res.status(200).json({ success: true, data: donor });
    } catch (err) {
      console.error('Error fetching donor:', err.message);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },

  /**
   * DELETE /api/donors/:id
   */
  async deleteDonor(req, res) {
    try {
      const { id } = req.params;
      if (!/^\d+$/.test(id)) {
        return res.status(400).json({ success: false, message: 'Invalid donor id.' });
      }

      const affectedRows = await donorModel.deleteDonor(id);
      if (affectedRows === 0) {
        return res.status(404).json({ success: false, message: 'Donor not found.' });
      }
      return res.status(200).json({ success: true, message: 'Donor deleted successfully.' });
    } catch (err) {
      console.error('Error deleting donor:', err.message);
      return res.status(500).json({ success: false, message: 'Internal server error.' });
    }
  },
};

module.exports = donorController;
