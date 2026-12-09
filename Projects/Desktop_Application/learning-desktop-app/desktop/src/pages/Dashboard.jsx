import React, { useState, useEffect } from 'react';
import { PlayCircle, Clock, BookOpen, ChevronRight, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import API from '../api/axios';

const Dashboard = () => {
  const { user } = useAuthStore();
  const [subjects, setSubjects] = useState([]);
  const [recentProgress, setRecentProgress] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch subjects and progress in parallel
        const [subjectsRes, progressRes] = await Promise.all([
          API.get('/subjects'),
          API.get('/progress')
        ]);

        const fetchedSubjects = subjectsRes.data.data;
        setSubjects(fetchedSubjects);

        // Find the most recently accessed video progress
        const progressList = progressRes.data.data;
        if (progressList && progressList.length > 0) {
          setRecentProgress(progressList[0]);
        }
        
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Loader2 className="animate-spin text-accent-primary" size={48} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="page-container dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1 className="text-gradient">Welcome back, {user?.name || 'Student'}</h1>
          <p className="subtitle">Ready to continue your learning journey?</p>
        </div>
      </header>

      <div className="dashboard-content">
        <section className="dashboard-section">
          <div className="section-header">
            <h2><Clock size={20} /> Continue Learning</h2>
          </div>
          
          {recentProgress && recentProgress.videoId ? (
            <div className="continue-card glass">
              <div className="continue-thumb" style={{ backgroundImage: `url(${recentProgress.videoId.thumbnail || 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=400&q=80'})` }}>
                <div className="play-overlay">
                  <PlayCircle size={48} />
                </div>
              </div>
              <div className="continue-info">
                <span className="badge">{recentProgress.videoId.subjectId?.name || 'Subject'}</span>
                <h3>{recentProgress.videoId.title}</h3>
                
                <div className="progress-container">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: recentProgress.isCompleted ? '100%' : '50%' }}></div>
                  </div>
                  <span className="progress-text">{recentProgress.isCompleted ? '100% Completed' : 'In Progress'}</span>
                </div>
                
                <Link to={`/video/${recentProgress.videoId._id}`} className="btn btn-primary mt-3">
                  Resume Video
                </Link>
              </div>
            </div>
          ) : (
            <div className="glass p-6 rounded-lg text-center" style={{ padding: '3rem', borderRadius: 'var(--radius-lg)' }}>
              <p style={{ color: 'var(--text-secondary)' }}>You haven't started any videos yet. Pick a subject below to begin!</p>
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <h2><BookOpen size={20} /> Your Subjects</h2>
            <Link to="/subjects" className="view-all">View All <ChevronRight size={16} /></Link>
          </div>
          
          <div className="subjects-grid">
            {subjects.map(sub => (
              <Link to={`/subjects/${sub._id}`} key={sub._id} className="subject-card glass">
                <div className="subject-icon">
                  <BookOpen size={24} />
                </div>
                <div className="subject-details">
                  <h3>{sub.name}</h3>
                  <p>Explore Subject</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
