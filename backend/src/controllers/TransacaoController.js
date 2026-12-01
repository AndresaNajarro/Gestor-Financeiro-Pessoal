const Transacao = require('../models/Transacao');

exports.criarTransacao = async (req, res) => {
  try {
    const novaTransacao = new Transacao(req.body);
    const transacaoSalva = await novaTransacao.save();
    res.status(201).json(transacaoSalva);
  } catch (error) {
    res.status(400).json({ message: 'Erro ao criar transação', error: error.message });
  }
};

exports.listarTransacoes = async (req, res) => {
  try {
    const transacoes = await Transacao.find().sort({ data: -1 });
    res.status(200).json(transacoes);
  } catch (error) {
    res.status(500).json({ message: 'Erro ao buscar transações', error: error.message });
  }
};

exports.deletarTransacao = async (req, res) => {
  try {
    await Transacao.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Transação deletada com sucesso' });
  } catch (error) {
    res.status(500).json({ message: 'Erro ao deletar transação', error: error.message });
  }
};