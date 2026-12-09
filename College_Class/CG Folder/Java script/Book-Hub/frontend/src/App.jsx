import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/Layout/PrivateRoute';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import BookList from './components/Books/BookList';
import AddBook from './components/Books/AddBook';
import ReadingLists from './components/ReadingLists/ReadingLists';
import DiscussionList from './components/Discussions/DiscussionList.jsx';
import DiscussionDetails from './components/Discussions/DiscussionDetails.jsx';
import MeetingList from './components/Meetings/MeetingList';
import UserProfile from './components/Profile/UserProfile';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            
            <Route path="/" element={<PrivateRoute><BookList /></PrivateRoute>} />
            <Route path="/books" element={<PrivateRoute><BookList /></PrivateRoute>} />
            <Route path="/add-book" element={<PrivateRoute><AddBook /></PrivateRoute>} />
            <Route path="/reading-lists" element={<PrivateRoute><ReadingLists /></PrivateRoute>} />
            <Route path="/discussions" element={<PrivateRoute><DiscussionList /></PrivateRoute>} />
            <Route path="/discussions/:id" element={<PrivateRoute><DiscussionDetails /></PrivateRoute>} />
            <Route path="/meetings" element={<PrivateRoute><MeetingList /></PrivateRoute>} />
            <Route path="/profile" element={<PrivateRoute><UserProfile /></PrivateRoute>} />
            
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;