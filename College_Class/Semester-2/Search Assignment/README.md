# Note Management System (Search Assignment)

This is a comprehensive RESTful API built with **Node.js, Express, and MongoDB**, designed to demonstrate advanced concepts in backend development. It serves as an extension to previous CRUD assignments by introducing complex database querying techniques, including search, filtering, sorting, and pagination.

## Project Objectives

1. **Rebuild Concepts**: Implement all foundational CRUD operations from scratch.
2. **Implement Search**: Utilize MongoDB `$regex` to search through text fields.
3. **Combine Query Operations**: Build advanced endpoints that handle filtering, sorting, and pagination simultaneously.
4. **Master Query Endpoint**: Create a single, powerful endpoint capable of processing search, filter, sort, and pagination together in one API call.

## Technologies Used

- **Node.js**: JavaScript runtime environment
- **Express.js**: Web framework for building the REST API
- **MongoDB**: NoSQL Database for storing notes
- **Mongoose**: ODM library for MongoDB
- **Dotenv**: Environment variable management

## API Endpoints Overview

The application exposes 18 distinct endpoints designed and committed sequentially:

### Basic CRUD Operations
- `POST /api/notes` - Create a single note
- `POST /api/notes/bulk` - Create multiple notes in bulk
- `GET /api/notes` - Fetch all notes
- `GET /api/notes/:id` - Fetch a single note by ID
- `PUT /api/notes/:id` - Completely replace a note
- `PATCH /api/notes/:id` - Partially update a note
- `DELETE /api/notes/:id` - Delete a single note
- `DELETE /api/notes/bulk` - Delete multiple notes in bulk

### Advanced Querying Endpoints
- `GET /api/notes/search` - Search notes by title
- `GET /api/notes/search/content` - Search notes by content
- `GET /api/notes/search/all` - Search notes by title OR content
- `GET /api/notes/filter-sort` - Combine filtering by category and sorting
- `GET /api/notes/filter-paginate` - Combine filtering and pagination
- `GET /api/notes/sort-paginate` - Combine sorting and pagination
- `GET /api/notes/search-filter` - Combine text search and categorical filtering
- `GET /api/notes/search-sort-paginate` - Search, sort, and paginate notes
- `GET /api/notes/filter-sort-paginate` - Filter, sort, and paginate notes
- `GET /api/notes/query` - **Master Endpoint**: Search, filter, sort, and paginate in a single request

## Local Setup Instructions

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Zeelkundariya/Search_Assignment.git
   cd Search_Assignment/notes-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Variables**:
   Create a `.env` file inside the `notes-app` folder with the following variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/notes_db
   ```

4. **Run the server**:
   ```bash
   npm run dev
   ```

The server will start running on `http://localhost:5000`.

## Git Discipline

This project was built following strict git conventions. Each of the 18 endpoints was implemented, tested, and committed as a single distinct commit on the `main` branch, ensuring a perfectly linear and easily reviewable history.
