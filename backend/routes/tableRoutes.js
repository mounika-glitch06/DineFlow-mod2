const express = require('express');
const router = express.Router();
const Table = require('../models/Table');
const MenuItem = require('../models/MenuItems');

// GET all tables
router.get('/', async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create a new table (auto-builds QR menu link)
router.post('/', async (req, res) => {
  try {
    const { tableNumber, capacity, status, frontendBaseUrl } = req.body;
    const baseUrl = frontendBaseUrl || 'http://localhost:5173';
    const qrMenuUrl = `${baseUrl}/?table=${tableNumber}`;

    const newTable = new Table({
      tableNumber,
      capacity,
      status: status || 'Available',
      qrMenuUrl,
    });

    const savedTable = await newTable.save();
    res.status(201).json(savedTable);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET menu for a scanned table QR code
router.get('/:tableNumber/menu', async (req, res) => {
  try {
    const tableNum = Number(req.params.tableNumber);
    const table = await Table.findOne({ tableNumber: tableNum });
    const items = await MenuItem.find({ isAvailable: true });

    res.json({
      table: table || { tableNumber: tableNum, qrMenuUrl: `http://localhost:5173/?table=${tableNum}` },
      menu: items,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;