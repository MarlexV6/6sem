const express = require('express');
const router = express.Router()
const mainController = require('../Controller/MainController')


router.get('/', mainController.getRenderStudents);

router.get('/all', mainController.getStudents);

router.get('/:id', mainController.getStudent);

router.post('/', mainController.postStudent);

router.put('/:id', mainController.putStudent);

router.delete("/:id", mainController.deleteStudent)
module.exports = router;