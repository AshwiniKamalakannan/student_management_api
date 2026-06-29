const mongoose = require('mongoose');
require('dotenv').config();
const Student = require('../models/Student');

const mockStudents = [
  {
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    rollNumber: "S1001",
    age: 15,
    grade: "10th Grade",
    courses: ["Mathematics", "Physics", "Chemistry"],
    status: "Active"
  },
  {
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@example.com",
    rollNumber: "S1002",
    age: 16,
    grade: "11th Grade",
    courses: ["English Literature", "History", "Biology"],
    status: "Active"
  },
  {
    firstName: "Michael",
    lastName: "Johnson",
    email: "michael.j@example.com",
    rollNumber: "S1003",
    age: 14,
    grade: "9th Grade",
    courses: ["Algebra", "General Science", "Geography"],
    status: "Active"
  },
  {
    firstName: "Emily",
    lastName: "Brown",
    email: "emily.b@example.com",
    rollNumber: "S1004",
    age: 15,
    grade: "10th Grade",
    courses: ["Mathematics", "Computer Science", "Art"],
    status: "Suspended"
  },
  {
    firstName: "David",
    lastName: "Wilson",
    email: "david.wilson@example.com",
    rollNumber: "S1005",
    age: 17,
    grade: "12th Grade",
    courses: ["Calculus", "Physics", "Economics"],
    status: "Graduated"
  },
  {
    firstName: "Sarah",
    lastName: "Davis",
    email: "sarah.davis@example.com",
    rollNumber: "S1006",
    age: 16,
    grade: "11th Grade",
    courses: ["English Literature", "Chemistry", "History"],
    status: "Active"
  }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/student_management';
    console.log(`Connecting to database for seeding: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    console.log('Clearing existing student records...');
    await Student.deleteMany({});

    console.log('Seeding mock student records...');
    const insertedStudents = await Student.insertMany(mockStudents);
    console.log(`Successfully seeded ${insertedStudents.length} students!`);

    await mongoose.disconnect();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
