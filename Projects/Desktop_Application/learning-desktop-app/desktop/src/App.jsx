import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Subjects from './pages/Subjects';
import SubjectDetails from './pages/SubjectDetails';
import Profile from './pages/Profile';
import VideoPlayer from './pages/VideoPlayer';
import './index.css';

function App() {
  return (
    <HashRouter>
      <div className="app-container" style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw' }}>
        <Navbar />
        
        <main style={{ flex: 1, overflowY: 'auto', background: 'radial-gradient(circle at 50% -20%, #1e293b, #0f172a)' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/subjects" element={<Subjects />} />
            <Route path="/subjects/:id" element={<SubjectDetails />} />
            <Route path="/video/:id" element={<VideoPlayer />} />
            <Route path="/learning" element={<Dashboard />} /> {/* Placeholder */}
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  );
}

export default App;
