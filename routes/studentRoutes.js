const express = require('express');
const router = express.Router();
const {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent
} = require('../controllers/studentController');
const { validateStudent } = require('../middleware/validator');

router.route('/')
  .post(validateStudent, createStudent)
  .get(getStudents);

router.route('/:id')
  .get(getStudentById)
  .put(validateStudent, updateStudent)
  .delete(deleteStudent);

module.exports = router;
