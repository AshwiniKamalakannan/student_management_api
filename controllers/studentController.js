const Student = require('../models/Student');

// Helper to determine if a string is a valid MongoDB ObjectId
const isValidObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

// @desc    Create new student
// @route   POST /api/students
// @access  Public
const createStudent = async (req, res, next) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({
      success: true,
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (supports search and pagination)
// @route   GET /api/students
// @access  Public
const getStudents = async (req, res, next) => {
  try {
    const { search, grade, status, page = 1, limit = 10 } = req.query;

    const query = {};

    // Filter by status if provided
    if (status) {
      query.status = status;
    }

    // Filter by grade if provided
    if (grade) {
      query.grade = grade;
    }

    // Search query (matches firstName, lastName, email, or rollNumber)
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } }
      ];
    }

    // Pagination
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const startIndex = (pageNum - 1) * limitNum;

    const totalStudents = await Student.countDocuments(query);
    const students = await Student.find(query)
      .skip(startIndex)
      .limit(limitNum)
      .sort({ createdAt: -1 }); // Newest first

    const totalPages = Math.ceil(totalStudents / limitNum);

    res.status(200).json({
      success: true,
      count: students.length,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages,
        totalStudents,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      },
      data: students
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single student by ID or Roll Number
// @route   GET /api/students/:id
// @access  Public
const getStudentById = async (req, res, next) => {
  try {
    const identifier = req.params.id;
    let student;

    if (isValidObjectId(identifier)) {
      student = await Student.findById(identifier);
    }

    // If not found by ObjectId (or identifier is roll number), try searching by rollNumber
    if (!student) {
      student = await Student.findOne({ rollNumber: identifier });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        error: `Student not found with identifier '${identifier}'`
      });
    }

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update student by ID or Roll Number
// @route   PUT /api/students/:id
// @access  Public
const updateStudent = async (req, res, next) => {
  try {
    const identifier = req.params.id;
    let student;

    // We search first to check if they exist
    if (isValidObjectId(identifier)) {
      student = await Student.findById(identifier);
    }

    if (!student) {
      student = await Student.findOne({ rollNumber: identifier });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        error: `Student not found with identifier '${identifier}'`
      });
    }

    // Update using findByIdAndUpdate or findOneAndUpdate
    const updatedStudent = await Student.findByIdAndUpdate(
      student._id,
      req.body,
      {
        returnDocument: 'after', // Return modified document
        runValidators: true // Run schema validations on update
      }
    );

    res.status(200).json({
      success: true,
      data: updatedStudent
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete student by ID or Roll Number
// @route   DELETE /api/students/:id
// @access  Public
const deleteStudent = async (req, res, next) => {
  try {
    const identifier = req.params.id;
    let student;

    if (isValidObjectId(identifier)) {
      student = await Student.findById(identifier);
    }

    if (!student) {
      student = await Student.findOne({ rollNumber: identifier });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        error: `Student not found with identifier '${identifier}'`
      });
    }

    await Student.findByIdAndDelete(student._id);

    res.status(200).json({
      success: true,
      message: `Student with roll number '${student.rollNumber}' deleted successfully`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent
};
