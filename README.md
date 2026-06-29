# Student Management System API

A robust RESTful API built using **Node.js**, **Express.js**, and **MongoDB** (with Mongoose) for managing student records.

## Features

- **Full CRUD Support**: Create, Retrieve, Update, and Delete student records.
- **Flexible Searching**: Search students by `firstName`, `lastName`, `email`, or `rollNumber`.
- **Filtering**: Filter students by `grade` or enrollment `status`.
- **Pagination**: Paginated results for the list endpoint (returns page, limit, total records, and total pages).
- **Flexible Identifier Lookup**: Look up students using either their database `_id` or unique school-issued `rollNumber`.
- **Data Validation**: Strict input validations (email format, minimum age limit, field completeness) on both Express and MongoDB schemas.
- **Robust Error Handling**: Centralized error middleware translating database-specific errors into clear client responses.

---

## Technical Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **Development Tools**: nodemon, dotenv, morgan, cors

---

## Prerequisites

Ensure you have the following installed on your machine:
1. **Node.js** (v18 or higher recommended)
2. **MongoDB Community Server** running locally (default port: `27017`) or a connection URI for **MongoDB Atlas**.

---

## Installation & Setup

1. **Clone/Move into the Project Directory**:
   ```bash
   cd student-management-api
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the root of the project (you can copy `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/student_management
   NODE_ENV=development
   ```

4. **Seed Database (Optional but Recommended)**:
   Pre-populate the database with dummy students to verify setup and query operations:
   ```bash
   npm run seed
   ```

5. **Start Development Server**:
   Runs the server with auto-reloading enabled via `nodemon`:
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:5000`.

---

## Project Structure

```text
student-management-api/
├── config/
│   └── db.js                 # MongoDB connection setup
├── controllers/
│   └── studentController.js  # Main logic for CRUD operations
├── middleware/
│   ├── errorHandler.js       # Global error handling middleware
│   └── validator.js          # Input request validator middleware
├── models/
│   └── Student.js            # Mongoose Student schema & validations
├── routes/
│   └── studentRoutes.js      # Student endpoint mapping
├── scripts/
│   └── seed.js               # Mock database seeder script
├── .env                      # Configuration file
├── .env.example              # Configuration template file
├── package.json              # Project packages & script definitions
└── README.md                 # Project documentation
```

---

## API Endpoints

### 1. Root API Info
- **URL**: `GET /`
- **Response**: Details available routes and API status.

### 2. Create Student
- **URL**: `POST /api/students`
- **Content-Type**: `application/json`
- **Request Body**:
  ```json
  {
    "firstName": "Alice",
    "lastName": "Wonder",
    "email": "alice.wonder@example.com",
    "rollNumber": "S1007",
    "age": 15,
    "grade": "10th Grade",
    "courses": ["Chemistry", "Algebra"]
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "success": true,
    "data": {
      "_id": "6a428a63ca9709f79ca1a451",
      "firstName": "Alice",
      "lastName": "Wonder",
      "email": "alice.wonder@example.com",
      "rollNumber": "S1007",
      "age": 15,
      "grade": "10th Grade",
      "courses": ["Chemistry", "Algebra"],
      "status": "Active",
      "createdAt": "2026-06-29T15:08:19.464Z",
      "updatedAt": "2026-06-29T15:08:19.464Z",
      "fullName": "Alice Wonder",
      "id": "6a428a63ca9709f79ca1a451"
    }
  }
  ```

### 3. Get All Students (Paginated, Searchable, Filterable)
- **URL**: `GET /api/students`
- **Query Parameters**:
  - `page`: Page number (default: `1`)
  - `limit`: Number of items per page (default: `10`)
  - `search`: Case-insensitive text match on `firstName`, `lastName`, `email`, or `rollNumber`.
  - `grade`: Filter by exact grade string (e.g. `10th Grade`).
  - `status`: Filter by status (`Active`, `Suspended`, `Graduated`).
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "count": 1,
    "pagination": {
      "page": 1,
      "limit": 10,
      "totalPages": 1,
      "totalStudents": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    },
    "data": [ ... ]
  }
  ```

### 4. Get Student by ID or Roll Number
- **URL**: `GET /api/students/:id`
  *(Note: `:id` can be either the MongoDB `_id` or the student's unique `rollNumber`)*
- **Response (200 OK)**: Returns the matching student object inside the `data` property.

### 5. Update Student
- **URL**: `PUT /api/students/:id`
  *(Note: `:id` can be either the MongoDB `_id` or the student's unique `rollNumber`)*
- **Request Body**: Fields to update (e.g., `{"grade": "11th Grade"}`).
- **Response (200 OK)**: Returns the updated student object.

### 6. Delete Student
- **URL**: `DELETE /api/students/:id`
  *(Note: `:id` can be either the MongoDB `_id` or the student's unique `rollNumber`)*
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Student with roll number 'S1006' deleted successfully"
  }
  ```
