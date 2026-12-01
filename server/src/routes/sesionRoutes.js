const express = require('express');
const router = express.Router();
const controller = require('../controllers/SesionController');

router.get('/', controller.listar.bind(controller));
router.get('/activas', controller.activas.bind(controller));
router.get('/:id', controller.obtener.bind(controller));
router.post('/', controller.iniciar.bind(controller));
router.put('/:id/finalizar', controller.finalizar.bind(controller));
router.delete('/:id', controller.eliminar.bind(controller));

module.exports = router;