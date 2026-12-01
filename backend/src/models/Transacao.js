const mongoose = require('mongoose');

const TransacaoSchema = new mongoose.Schema({
  descricao: { type: String, required: true },
  valor: { type: Number, required: true },
  tipo: { type: String, enum: ['receita', 'despesa'], required: true }, 
  categoria: { type: String, required: true },
  data: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transacao', TransacaoSchema);