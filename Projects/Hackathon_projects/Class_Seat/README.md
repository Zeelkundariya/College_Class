# SeatSync – Classroom Seat Booking & Management System

SeatSync is a real-time classroom seat booking and management system designed for colleges and schools. The system operates like a movie theater seat selector, allowing students to log in, view the visual grid layout of classroom seating, choose an available seat, and reserve it. Seat selections are synchronized in real time across all active users using Socket.IO.

---

## 🌐 Live Deployments
- **Backend API (Render)**: [https://seat-booking-website.onrender.com](https://seat-booking-website.onrender.com)
- **Frontend Client (Vercel)**: [https://seat-booking-website-l8m74ykbx.vercel.app](https://seat-booking-website-l8m74ykbx.vercel.app)

---
## Architecture & Tech Stack

### Backend
- **Node.js & Express.js**: Application server API routing.
- **MongoDB & Mongoose**: Database storage.
- **Socket.IO**: Real-time bidirectional event communication.
- **JWT Authentication & bcryptjs**: Secure student/admin authorization.

### Frontend
- **React.js (Vite)**: Clean and fast single-page app interface.
- **Tailwind CSS**: Professional, modern SaaS-style dashboard layout.
- **React Router DOM**: Client-side page navigation with route protection.
- **Socket.IO Client**: Live seat state listeners.
- **Axios**: HTTP API client.
- **Lucide React**: Clean typography icons.

---

## Database Concurrency & Race-Condition Control
To ensure data integrity and prevent double-booking on standard standalone MongoDB instances (without requiring multi-document transactions which require MongoDB replica sets):
1. **Unique Compound Index**: The `Seat` collection indexes `classroomId + seatNumber` to prevent duplication.
2. **Student Seat Limit**: The `Booking` model indexes `studentId` uniquely, guaranteeing a student cannot hold more than one booking at a time across all classrooms.
3. **Partial Unique Index**: The `Seat` model indexes `bookedBy` uniquely only when it is not null. This ensures that no two seats can be assigned to the same student at the same time.
4. **Atomic Queries**: Seat reservations use atomic MongoDB updates:
   ```javascript
   Seat.findOneAndUpdate(
     { _id: seatId, isBooked: false, bookedBy: null },
     { isBooked: true, bookedBy: studentId }
   );
   ```
   This guarantees that if two students click the same seat at the exact same millisecond, only the first query succeeds (returns the updated seat document). The second query will find no matching document (since `isBooked` is now `true`) and return `null`, prompting a friendly concurrency error.

---

## Installation & Setup

### Prerequisites
- Node.js installed locally.
- MongoDB server running locally (usually at `mongodb://localhost:27017`).

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables. Create a `.env` file (see template in `.env.example`):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/seatsync
   JWT_SECRET=supersecretjwtkeyforseatsyncbookingapp123!
   FRONTEND_URL=http://localhost:5173
   ```
4. Run the database seed script to generate classrooms (Classroom 1 & 2), their grids, and a default admin user:
   ```bash
   npm run seed
   ```
   *Seeded Admin Credentials:*
   - **Email:** `admin@seatsync.com`
   - **Password:** `admin123`

5. Start the backend development server:
   ```bash
   npm run dev
   ```

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables. Create a `.env` file:
   ```env
   VITE_API_URL=http://localhost:5000
   VITE_SOCKET_URL=http://localhost:5000
   ```
4. Start the frontend development server:
   ```bash
   npm run dev
   ```
5. Open your browser:
   - **Student Portal**: [http://localhost:5173/login](http://localhost:5173/login) (Only students can log in here)
   - **Admin Portal**: [http://localhost:5173/admin/login](http://localhost:5173/admin/login) (Only admins can log in here)

---

## Seeding Details
The classroom seed config matches the requirements:
- **Classroom 1**: Code `CLASSROOM_1`, 6 rows (A-F) × 9 seats per row = 54 seats.
- **Classroom 2**: Code `CLASSROOM_2`, 7 rows (A-G) × 12 seats per row = 84 seats (scrolls horizontally on small devices).

---

## Running Verification Tests
To test the race-condition handler and verify that double-bookings are successfully blocked:
1. Make sure your MongoDB is running and you have run the seed script.
2. In a terminal, run:
   ```bash
   cd backend
   ```
3. Execute the concurrency test script:
   ```bash
   node scratch/test_concurrency.js
   ```
   This script spins up two concurrent threads attempting to book the same seat at the same millisecond and verifies that only one succeeds.
