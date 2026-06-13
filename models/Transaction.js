const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  customerId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Customer', 
    required: true 
  },
  type: { 
    type: String, 
    enum: ['CREDIT', 'PAYMENT'], 
    required: true 
  },
  amount: { type: Number, required: true, min: 0 },
  description: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', TransactionSchema);