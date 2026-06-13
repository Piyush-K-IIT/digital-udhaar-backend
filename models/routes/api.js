const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Transaction = require('../models/Transaction');

// 1. Fetch all customers
router.get('/customers', async (req, res) => {
  try {
    const customers = await Customer.find().sort({ updatedAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Onboard a new customer
router.post('/customers', async (req, res) => {
  try {
    const { name, phone } = req.body;
    const newCustomer = new Customer({ name, phone });
    await newCustomer.save();
    res.status(201).json(newCustomer);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. Get transactions for a specific customer
router.get('/transactions/:customerId', async (req, res) => {
  try {
    const txs = await Transaction.find({ customerId: req.params.customerId }).sort({ createdAt: -1 });
    res.json(txs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Post a new transaction & update customer total balance atomically
router.post('/transactions', async (req, res) => {
  try {
    const { customerId, type, amount, description } = req.body;
    
    // Create and save the new transaction document
    const newTx = new Transaction({ customerId, type, amount, description });
    await newTx.save();

    // Dynamically scale the net balance adjustment up or down
    const balanceAdjustment = type === 'CREDIT' ? amount : -amount;

    // Atomically increment/decrement totalBalance and return the fresh doc state
    const updatedCustomer = await Customer.findByIdAndUpdate(
      customerId,
      { $inc: { totalBalance: balanceAdjustment } },
      { returnDocument: 'after' } // Updated to eliminate the deprecation warning
    );

    res.status(201).json({ transaction: newTx, customer: updatedCustomer });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;