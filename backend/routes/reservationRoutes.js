const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');

function generateReservationCode() {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `DF-${randomNum}`;
}

// POST create a new table reservation
router.post('/', async (req, res) => {
  try {
    const { customerName, phone, date, timeSlot, partySize, tableNumber } = req.body;

    let reservationCode = generateReservationCode();
    while (await Reservation.exists({ reservationCode })) {
      reservationCode = generateReservationCode();
    }

    const reservation = new Reservation({
      customerName,
      phone,
      date,
      timeSlot,
      partySize,
      tableNumber: tableNumber || null,
      reservationCode,
      status: 'Confirmed',
    });

    const saved = await reservation.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET reservation by code (e.g., DF-1096)
router.get('/:code', async (req, res) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const reservation = await Reservation.findOne({ reservationCode: code });
    if (!reservation) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json(reservation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH cancel a reservation by code
router.patch('/:code/cancel', async (req, res) => {
  try {
    const code = req.params.code.trim().toUpperCase();
    const updated = await Reservation.findOneAndUpdate(
      { reservationCode: code },
      { status: 'Cancelled' },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ error: 'Reservation not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;