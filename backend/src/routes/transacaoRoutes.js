const express = require('express');
const router = express.Router();
const TransacaoController = require('../controllers/TransacaoController');

router.post('/', TransacaoController.criarTransacao);
router.get('/', TransacaoController.listarTransacoes);
router.delete('/:id', TransacaoController.deletarTransacao);

module.exports = router;