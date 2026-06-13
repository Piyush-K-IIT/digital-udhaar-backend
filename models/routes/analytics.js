const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction'); // Your Transaction Schema

router.get('/monthly-volume', async (req, res) => {
  try {
    const monthlyData = await Transaction.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          totalCredit: {
            $sum: { $cond: [{ $eq: ["$type", "CREDIT"] }, "$amount", 0] }
          },
          totalPayment: {
            $sum: { $cond: [{ $eq: ["$type", "PAYMENT"] }, "$amount", 0] }
          }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Format data cleanly for Recharts: e.g., { name: 'Jan 2026', Credit: 4500, Cash: 3200 }
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedData = monthlyData.map(item => ({
      name: `${monthNames[item._id.month - 1]} ${item._id.year}`,
      Credit: item.totalCredit,
      Cash: item.totalPayment
    }));

    res.json(formattedData);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch charts aggregation data" });
  }
});

module.exports = router;

