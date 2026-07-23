// models/donorModel.js
// Data-access layer. ALL queries use parameterized placeholders (?) to prevent SQL injection.
// Business logic stays out of here — this file only talks to the database.

const pool = require('../config/database');

const donorModel = {
  /**
   * Insert a new donor. Returns the inserted row's id.
   */
  async createDonor(donor) {
    const sql = `
      INSERT INTO donors (
        full_name, date_of_birth, gender, blood_group, mobile_number,
        email, city, area, last_donation_date, availability_status,
        emergency_contact, consent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const params = [
      donor.full_name,
      donor.date_of_birth,
      donor.gender,
      donor.blood_group,
      donor.mobile_number,
      donor.email,
      donor.city,
      donor.area,
      donor.last_donation_date,
      donor.availability_status,
      donor.emergency_contact,
      donor.consent,
    ];

    const [result] = await pool.execute(sql, params);
    return result.insertId;
  },

  /**
   * Fetch all donors, most recent first.
   */
  async getAllDonors() {
    const [rows] = await pool.execute('SELECT * FROM donors ORDER BY created_at DESC');
    return rows;
  },

  /**
   * Fetch a single donor by id.
   */
  async getDonorById(id) {
    const [rows] = await pool.execute('SELECT * FROM donors WHERE id = ?', [id]);
    return rows[0] || null;
  },

  /**
   * Check whether a mobile number is already registered (used for a friendlier
   * duplicate error before hitting the DB's UNIQUE constraint).
   */
  async findByMobileNumber(mobileNumber) {
    const [rows] = await pool.execute('SELECT id FROM donors WHERE mobile_number = ?', [
      mobileNumber,
    ]);
    return rows[0] || null;
  },

  /**
   * Delete a donor by id. Returns number of affected rows.
   */
  async deleteDonor(id) {
    const [result] = await pool.execute('DELETE FROM donors WHERE id = ?', [id]);
    return result.affectedRows;
  },
};

module.exports = donorModel;
