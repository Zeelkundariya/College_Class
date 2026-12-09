# 📚 BookLib - Collaborative Book Library System

A modern, full-stack web application for book enthusiasts to discover, track, rate, and discuss their favorite books.  Built with the MERN stack (MongoDB, Express. js, React, Node.js) and styled with Tailwind CSS.

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://book-hub-sable. vercel.app)
[![License](https://img.shields.io/badge/license-ISC-blue. svg)](LICENSE)

## ✨ Features

### 📖 Book Management
- **Browse Books**: View all books in a beautiful, responsive grid layout
- **Add Books**:  Contribute to the library by adding new books with detailed information
- **Search & Filter**: Find books by title, author, or filter by genre
- **Rate Books**: Share your opinions by rating books
- **Delete Books**: Remove books from the library (with confirmation)

### 📝 Reading Lists
- **Create Custom Lists**: Organize books into personalized reading lists
- **Manage Collections**: Add or remove books from your reading lists
- **Track Progress**: Keep track of your reading journey

### 💬 Discussions
- **Start Conversations**: Create discussion threads about your favorite books
- **Engage with Community**: Participate in book discussions
- **Tag Topics**:  Organize discussions with relevant tags
- **Comment System**: Share thoughts and opinions on ongoing discussions

### 🤝 Virtual Meetings
- **Schedule Book Clubs**: Organize virtual or in-person book club meetings
- **RSVP System**: Attendees can join or leave meetings
- **Meeting Details**: Set location, date, time, and participant limits
- **Book Integration**: Link meetings to specific books

### 👤 User Profile
- **Personal Dashboard**: View your contributions and activity
- **Statistics**: Track your reading lists, discussions, and meetings
- **Recent Activity**: Monitor your latest interactions

## 🚀 Tech Stack

### Frontend
- **React 18.2** - Modern UI library
- **Vite** - Fast build tool and dev server
- **React Router v6** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Axios** - HTTP client for API requests

### Backend
- **Node. js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication & authorization
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## 📋 Prerequisites

Before you begin, ensure you have the following installed: 
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Akashrana1001/Book-Hub.git
cd Book-Hub
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create . env file
touch .env
```

Add the following environment variables to `.env`:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

```bash
# Start the backend server
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📁 Project Structure

```
Book-Hub/
├── backend/
│   ├── config/           # Configuration files
│   ├── middleware/       # Authentication & other middleware
│   ├── models/          # Mongoose schemas (User, Book, ReadingList, etc.)
│   ├── routes/          # API routes
│   │   ├── auth.js
│   │   ├── books.js
│   │   ├── readingLists.js
│   │   ├── discussion.js
│   │   └── meetings.js
│   ├── server.js        # Entry point
│   └── package. json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Auth/           # Login & Signup
    │   │   ├── Books/          # BookList, BookCard, AddBook
    │   │   ├── Discussions/    # Discussion components
    │   │   ├── Layout/         # Navbar, PrivateRoute
    │   │   ├── Meetings/       # Meeting components
    │   │   ├── Profile/        # User profile
    │   │   └── ReadingLists/   # Reading list components
    │   ├── context/            # AuthContext
    │   ├── utils/              # API utilities
    │   └── App.jsx             # Main app component
    └── package.json
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - User login

### Books
- `GET /api/books` - Get all books (with search & filter)
- `POST /api/books` - Add a new book
- `PUT /api/books/:id` - Update book
- `DELETE /api/books/:id` - Delete book
- `POST /api/books/:id/rate` - Rate a book

### Reading Lists
- `GET /api/reading-lists` - Get all reading lists
- `POST /api/reading-lists` - Create a reading list
- `PUT /api/reading-lists/:id` - Update reading list
- `DELETE /api/reading-lists/:id` - Delete reading list
- `POST /api/reading-lists/:id/books` - Add book to list
- `DELETE /api/reading-lists/:id/books/:bookId` - Remove book from list

### Discussions
- `GET /api/discussions` - Get all discussions
- `POST /api/discussions` - Create discussion
- `GET /api/discussions/:id` - Get discussion details
- `POST /api/discussions/:id/comments` - Add comment

### Meetings
- `GET /api/meetings` - Get all meetings
- `POST /api/meetings` - Create meeting
- `POST /api/meetings/:id/join` - Join meeting
- `POST /api/meetings/:id/leave` - Leave meeting

## 🎨 Features in Detail

### Book Genres
The application supports the following genres:
- Fiction
- Non-Fiction
- Mystery
- Thriller
- Science Fiction
- Fantasy
- Romance
- Biography
- History
- Self-Help
- Other

### Sorting Options
- Newest First
- Highest Rated
- By Title (A-Z)
- By Author

## 🔐 Authentication

The application uses JWT (JSON Web Tokens) for authentication: 
- Tokens are stored in localStorage
- Protected routes require valid authentication
- Automatic redirection to login for unauthenticated users

## 🌐 Deployment

### Frontend (Vercel)
The frontend is deployed on Vercel and accessible at:
https://book-hub-sable.vercel.app

### Backend
Ensure your backend is deployed and update the API base URL in the frontend accordingly.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 👥 Authors

- Akash Rana - [@Akashrana1001](https://github.com/Akashrana1001)

## 🙏 Acknowledgments

- Inspiration from various book tracking platforms
- React and Node.js communities for excellent documentation
- Tailwind CSS for the amazing utility-first framework

## 📧 Contact

For questions or feedback, please open an issue on GitHub. 

---

**Happy Reading!  📚✨**
