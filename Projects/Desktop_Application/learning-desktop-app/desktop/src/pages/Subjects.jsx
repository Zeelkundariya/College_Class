import React, { useState, useEffect } from 'react';
import { BookOpen, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

const Subjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const response = await API.get('/subjects');
        setSubjects(response.data.data);
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
        setError('Failed to load subjects library.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubjects();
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
    <div className="page-container">
      <header className="dashboard-header">
        <h1 className="text-gradient">Course Library</h1>
        <p className="subtitle">Browse all available subjects.</p>
      </header>

      <div className="subjects-grid">
        {subjects.map(sub => (
          <Link to={`/subjects/${sub._id}`} key={sub._id} className="subject-card glass">
            <div className="subject-icon">
              <BookOpen size={24} />
            </div>
            <div className="subject-details">
              <h3>{sub.name}</h3>
              <p>{sub.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Subjects;
